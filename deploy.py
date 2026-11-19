#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
雅行日本 · 高端包车系统 (Miyabi Japan VIP Charter)
标准工程化极速部署工具 (Production Deployment CLI)

特点：
1. 解决 Windows OpenSSH 管道假死与 EOF 阻塞问题 (-n + stdin=DEVNULL + timeout 保护)
2. 支持单端独立部署 (pc / mobile / backend / all)，杜绝无意义的全量重编
3. 支持 --no-build 模式 (跳过 build，极速推已有 dist 产物，3~5s 即可完成)
4. 多目标部署支持并行并发构建与传输 (ThreadPoolExecutor)
5. 静态资源覆盖即生效，去除无谓的 Nginx reload
6. 自动执行部署后 HTTP 健康探测与秒级耗时统计
"""

import os
import sys
import argparse
import subprocess
import tarfile
import tempfile
import time
import urllib.request
from concurrent.futures import ThreadPoolExecutor

# 强制 UTF-8 控制台编码
sys.stdout.reconfigure(encoding='utf-8')
sys.stderr.reconfigure(encoding='utf-8')

# 服务器配置
SERVER = "ubuntu@124.222.72.106"
KEY_PATH = os.path.expanduser(r"~/.ssh/daily_worklog_server")
if not os.path.exists(KEY_PATH):
    KEY_PATH = r"C:\Users\86550\.ssh\daily_worklog_server"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

TARGET_CONFIG = {
    "backend": {
        "name": "后端服务 (NestJS)",
        "build_cwd": os.path.join(BASE_DIR, "backend"),
        "build_cmd": "pnpm build",
        "dist_dir": os.path.join(BASE_DIR, "backend", "dist"),
        "remote_dest": "/var/www/japan-charter-api/dist",
        "post_cmd": "pm2 reload japan-charter-api --update-env",
        "health_url": "https://charter.kkjss.top/api"
    },
    "pc": {
        "name": "PC管理中台 (React+Vite)",
        "build_cwd": os.path.join(BASE_DIR, "pc"),
        "build_cmd": "pnpm build",
        "dist_dir": os.path.join(BASE_DIR, "pc", "dist"),
        "remote_dest": "/var/www/japan-charter",
        "post_cmd": "",  # 静态资源覆盖即生效，无需 reload Nginx
        "health_url": "https://charter.kkjss.top"
    },
    "mobile": {
        "name": "移动端H5 (Uni-app)",
        "build_cwd": os.path.join(BASE_DIR, "mobile"),
        "build_cmd": "pnpm build:h5",
        "dist_dir": os.path.join(BASE_DIR, "mobile", "dist", "build", "h5"),
        "remote_dest": "/var/www/japan-charter/m",
        "post_cmd": "",  # 静态资源覆盖即生效，无需 reload Nginx
        "health_url": "https://charter.kkjss.top/m"
    }
}

def log_info(msg):
    print(f"\033[36m[INFO]\033[0m {msg}", flush=True)

def log_success(msg):
    print(f"\033[32m[SUCCESS]\033[0m {msg}", flush=True)

def log_warn(msg):
    print(f"\033[33m[WARN]\033[0m {msg}", flush=True)

def log_error(msg):
    print(f"\033[31m[ERROR]\033[0m {msg}", flush=True)

def run_local_cmd(cmd_str, cwd=None, timeout=180):
    """运行本地命令，带有超时保护"""
    try:
        res = subprocess.run(
            cmd_str,
            cwd=cwd,
            shell=True,
            capture_output=True,
            text=True,
            encoding='utf-8',
            errors='replace',
            timeout=timeout
        )
        if res.returncode != 0:
            log_error(f"本地命令执行失败: {cmd_str}\n{res.stderr.strip()}")
            return False
        return True
    except subprocess.TimeoutExpired:
        log_error(f"本地命令执行超时 ({timeout}s): {cmd_str}")
        return False
    except Exception as e:
        log_error(f"本地命令异常: {cmd_str} -> {e}")
        return False

def run_ssh_cmd(remote_cmd, timeout=30):
    """
    运行远程 SSH 命令
    必须带 -n 和 stdin=DEVNULL 以规避 Windows OpenSSH 挂死管道缺陷
    """
    ssh_args = [
        "ssh", "-n",
        "-o", "BatchMode=yes",
        "-o", "StrictHostKeyChecking=no",
        "-o", "ConnectTimeout=10",
        "-i", KEY_PATH,
        SERVER, remote_cmd
    ]
    try:
        res = subprocess.run(
            ssh_args,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            encoding='utf-8',
            errors='replace',
            timeout=timeout
        )
        if res.returncode != 0:
            log_error(f"远程命令执行失败: {remote_cmd}\n{res.stderr.strip()}")
            return False, res.stdout, res.stderr
        return True, res.stdout, res.stderr
    except subprocess.TimeoutExpired:
        log_error(f"远程命令执行超时 ({timeout}s): {remote_cmd}")
        return False, "", "TimeoutExpired"
    except Exception as e:
        log_error(f"远程命令异常: {remote_cmd} -> {e}")
        return False, "", str(e)

def run_scp(local_file, remote_file, timeout=60):
    """上传本地文件至远端"""
    scp_args = [
        "scp",
        "-o", "BatchMode=yes",
        "-o", "StrictHostKeyChecking=no",
        "-o", "ConnectTimeout=10",
        "-i", KEY_PATH,
        local_file, f"{SERVER}:{remote_file}"
    ]
    try:
        res = subprocess.run(
            scp_args,
            stdin=subprocess.DEVNULL,
            capture_output=True,
            text=True,
            encoding='utf-8',
            errors='replace',
            timeout=timeout
        )
        if res.returncode != 0:
            log_error(f"SCP 上传失败: {local_file} -> {remote_file}\n{res.stderr.strip()}")
            return False
        return True
    except subprocess.TimeoutExpired:
        log_error(f"SCP 上传超时 ({timeout}s): {local_file}")
        return False
    except Exception as e:
        log_error(f"SCP 异常: {e}")
        return False

def probe_url(url, timeout=5):
    """快速探测 URL 状态"""
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Miyabi-Deploy-Probe/1.0'})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return resp.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception:
        return 0

def check_status():
    """查看远程服务器状态及健康检查"""
    log_info("正在查询远程服务器状态...")
    ok, stdout, stderr = run_ssh_cmd("pm2 status japan-charter-api && uptime")
    if ok:
        print("\n=== [PM2 & 系统负载] ===")
        print(stdout.strip())
    else:
        log_error("无法获取 PM2 状态")

    print("\n=== [线上各端 HTTP 探针] ===")
    for key, item in TARGET_CONFIG.items():
        code = probe_url(item["health_url"])
        status_sym = "✅" if code == 200 else f"⚠️ (HTTP {code})"
        print(f"  • {item['name']:<20}: {item['health_url']} -> {status_sym}")

def deploy_single_target(target_key, skip_build=False):
    """部署单个目标"""
    conf = TARGET_CONFIG[target_key]
    name = conf["name"]
    t0 = time.time()
    log_info(f"👉 开始部署 {name} [{target_key}]...")

    # 1. 本地构建
    if not skip_build:
        log_info(f"[{target_key}] 正在执行构建: {conf['build_cmd']} ...")
        t_build_start = time.time()
        if not run_local_cmd(conf["build_cmd"], cwd=conf["build_cwd"]):
            return False
        log_success(f"[{target_key}] 构建完成，耗时 {time.time() - t_build_start:.1f}s")
    else:
        log_info(f"[{target_key}] 跳过本地构建 (--no-build)，直接发布现有产物")

    if not os.path.exists(conf["dist_dir"]):
        log_error(f"[{target_key}] 构建产物目录不存在: {conf['dist_dir']}")
        return False

    # 2. 压缩打包
    with tempfile.NamedTemporaryFile(suffix=".tar.gz", delete=False) as tmp:
        archive_path = tmp.name

    try:
        t_pack = time.time()
        with tarfile.open(archive_path, "w:gz") as tar:
            for item in os.listdir(conf["dist_dir"]):
                full_path = os.path.join(conf["dist_dir"], item)
                tar.add(full_path, arcname=item)
            if target_key == "backend":
                data_dir = os.path.join(BASE_DIR, "backend", "data")
                if os.path.exists(data_dir):
                    tar.add(data_dir, arcname="data_seed")
        size_mb = os.path.getsize(archive_path) / (1024 * 1024)
        log_info(f"[{target_key}] 打包完成: {size_mb:.2f} MB (耗时 {time.time() - t_pack:.1f}s)")

        # 3. SCP 上传
        remote_tar = f"/tmp/{os.path.basename(archive_path)}"
        t_upload = time.time()
        if not run_scp(archive_path, remote_tar):
            return False
        log_info(f"[{target_key}] 产物上传成功 (耗时 {time.time() - t_upload:.1f}s)")

        # 4. 远程解压与后置命令
        if target_key == "backend":
            extract_cmd = (
                f"mkdir -p {conf['remote_dest']} && mkdir -p /var/www/japan-charter-api/data && "
                f"tar -xzf {remote_tar} -C {conf['remote_dest']} && "
                f"if [ -d {conf['remote_dest']}/data_seed ]; then "
                f"cp -n {conf['remote_dest']}/data_seed/* /var/www/japan-charter-api/data/ 2>/dev/null || true; "
                f"rm -rf {conf['remote_dest']}/data_seed; fi && "
                f"rm -f {remote_tar}"
            )
        else:
            extract_cmd = f"mkdir -p {conf['remote_dest']} && tar -xzf {remote_tar} -C {conf['remote_dest']} && rm -f {remote_tar}"

        if conf["post_cmd"]:
            extract_cmd += f" && {conf['post_cmd']}"

        t_remote = time.time()
        ok, stdout, stderr = run_ssh_cmd(extract_cmd)
        if not ok:
            return False
        log_info(f"[{target_key}] 远端解压应用成功 (耗时 {time.time() - t_remote:.1f}s)")

    finally:
        if os.path.exists(archive_path):
            try:
                os.remove(archive_path)
            except Exception:
                pass

    # 5. 健康检查
    probe_code = probe_url(conf["health_url"])
    probe_status = f"✅ HTTP {probe_code}" if probe_code == 200 else f"⚠️ HTTP {probe_code}"

    total_cost = time.time() - t0
    log_success(f"🎉 [{target_key}] {name} 部署完成！总耗时: {total_cost:.1f}s | 状态: {probe_status}")
    return True

def main():
    parser = argparse.ArgumentParser(
        description="雅行日本 (Miyabi Japan VIP Charter) 标准工程化部署 CLI",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
示例:
  python deploy.py pc                 # 仅构建并部署 PC 管理端 (约10~15秒)
  python deploy.py mobile             # 仅构建并部署 移动端H5 (约15秒)
  python deploy.py backend            # 仅构建并部署 后端NestJS (约8秒)
  python deploy.py all                # 全量并发构建与部署三端
  python deploy.py pc --no-build      # 跳过本地构建，直接推送已有产物 (极速3~5秒)
  python deploy.py --status           # 巡检线上 PM2 与各端 HTTP 可用性
        """
    )
    parser.add_argument("target", choices=["all", "backend", "pc", "mobile"], default="all", nargs="?", help="部署目标端")
    parser.add_argument("--no-build", action="store_true", help="跳过本地编译，直接上传已有 dist 目录")
    parser.add_argument("-s", "--status", action="store_true", help="仅查询服务器各服务当前状态")
    args = parser.parse_args()

    if args.status:
        check_status()
        return

    start_time = time.time()
    targets = ["backend", "pc", "mobile"] if args.target == "all" else [args.target]

    print("\n" + "="*50)
    print(f"🚀 Miyabi Japan VIP Charter 部署任务启动")
    print(f"🎯 目标: {', '.join(targets)} | 跳过构建: {args.no_build}")
    print("="*50 + "\n")

    if len(targets) == 1:
        success = deploy_single_target(targets[0], skip_build=args.no_build)
    else:
        # 多目标并行执行
        log_info(f"启动多端并行构建与部署 (线程池: 3)...")
        with ThreadPoolExecutor(max_workers=3) as pool:
            futures = {pool.submit(deploy_single_target, t, args.no_build): t for t in targets}
            results = {}
            for future in futures:
                t_name = futures[future]
                try:
                    results[t_name] = future.result()
                except Exception as e:
                    log_error(f"[{t_name}] 任务执行抛出异常: {e}")
                    results[t_name] = False
        success = all(results.values())

    total_elapsed = time.time() - start_time
    print("\n" + "="*50)
    if success:
        log_success(f"🎊 所有部署目标处理完毕，全流程总耗时: {total_elapsed:.1f}s")
    else:
        log_error(f"部分或全部部署任务失败，总耗时: {total_elapsed:.1f}s")
    print("="*50 + "\n")

    if not success:
        sys.exit(1)

if __name__ == "__main__":
    main()
