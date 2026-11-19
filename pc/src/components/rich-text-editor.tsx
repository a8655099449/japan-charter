import { useState, useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import ImageExtension from '@tiptap/extension-image'
import LinkExtension from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import {
  Bold,
  Italic,
  Strikethrough,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Minus,
  Image as ImageIcon,
  Link as LinkIcon,
  Undo2,
  Redo2,
  FileCode,
  Eye,
  Eraser,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  minHeight?: string
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = '在此输入正文内容，支持直接输入或粘贴排版图文...',
  className,
  minHeight = '360px',
}: RichTextEditorProps) {
  const [isSourceMode, setIsSourceMode] = useState(false)
  const [sourceCode, setSourceCode] = useState(value || '')

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),
      ImageExtension.configure({
        allowBase64: true,
        inline: false,
        HTMLAttributes: {
          class: 'rounded-lg max-w-full my-3 block shadow-sm',
        },
      }),
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline font-medium',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content: value || '',
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm max-w-none focus:outline-none p-4 leading-relaxed text-foreground min-h-[300px]',
          'prose-headings:font-bold prose-headings:text-foreground prose-h2:text-lg prose-h2:border-l-4 prose-h2:border-primary prose-h2:pl-2.5 prose-h2:my-3',
          'prose-h3:text-base prose-h3:my-2',
          'prose-p:my-2 prose-p:leading-relaxed',
          'prose-blockquote:border-l-4 prose-blockquote:border-muted-foreground/30 prose-blockquote:bg-muted/30 prose-blockquote:p-2.5 prose-blockquote:rounded-r-md prose-blockquote:italic',
          'prose-ul:list-disc prose-ul:pl-5 prose-ol:list-decimal prose-ol:pl-5'
        ),
      },
    },
    onUpdate: ({ editor: ed }) => {
      const html = ed.getHTML()
      onChange(html)
      setSourceCode(html)
    },
  })

  // 同步外部传入的 value
  useEffect(() => {
    if (editor && value !== undefined && value !== editor.getHTML() && !isSourceMode) {
      editor.commands.setContent(value || '', { emitUpdate: false })
      setSourceCode(value || '')
    }
  }, [value, editor, isSourceMode])

  // 切换代码模式
  const handleToggleSource = () => {
    if (isSourceMode) {
      // 从源码模式切回富文本模式
      editor?.commands.setContent(sourceCode, { emitUpdate: true })
      onChange(sourceCode)
      setIsSourceMode(false)
    } else {
      // 从富文本模式切到源码模式
      const html = editor?.getHTML() || ''
      setSourceCode(html)
      setIsSourceMode(true)
    }
  }

  const handleSourceChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value
    setSourceCode(val)
    onChange(val)
  }

  // 插入图片
  const addImage = () => {
    const url = window.prompt('请输入图片外部链接 (URL) 或上传后的 OSS 链接:')
    if (url && editor) {
      editor.chain().focus().setImage({ src: url }).run()
    }
  }

  // 插入链接
  const setLink = () => {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href
    const url = window.prompt('请输入超链接 URL:', previousUrl)

    if (url === null) return
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }

  return (
    <div className={cn('flex flex-col border rounded-xl overflow-hidden bg-background shadow-xs', className)}>
      {/* 顶部现代化富文本工具栏 */}
      <div className="flex flex-wrap items-center justify-between gap-1 border-b bg-muted/40 p-2 text-muted-foreground">
        <div className="flex flex-wrap items-center gap-0.5">
          {/* 撤销 / 重做 */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={!editor?.can().undo() || isSourceMode}
            onClick={() => editor?.chain().focus().undo().run()}
            title="撤销 (Ctrl+Z)"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7 mr-1"
            disabled={!editor?.can().redo() || isSourceMode}
            onClick={() => editor?.chain().focus().redo().run()}
            title="重做 (Ctrl+Y)"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* 标题 */}
          <Button
            type="button"
            variant={editor?.isActive('heading', { level: 2 }) ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 px-2 text-xs font-bold gap-1"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            title="二级大标题"
          >
            <Heading2 className="h-3.5 w-3.5" />
            <span>标题 2</span>
          </Button>
          <Button
            type="button"
            variant={editor?.isActive('heading', { level: 3 }) ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 px-2 text-xs font-semibold gap-1"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
            title="三级中标题"
          >
            <Heading3 className="h-3.5 w-3.5" />
            <span>标题 3</span>
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* 常用行内样式 */}
          <Button
            type="button"
            variant={editor?.isActive('bold') ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().toggleBold().run()}
            title="加粗 (Ctrl+B)"
          >
            <Bold className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant={editor?.isActive('italic') ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            title="斜体 (Ctrl+I)"
          >
            <Italic className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant={editor?.isActive('strike') ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().toggleStrike().run()}
            title="删除线"
          >
            <Strikethrough className="h-3.5 w-3.5" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* 列表与引用 */}
          <Button
            type="button"
            variant={editor?.isActive('bulletList') ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            title="无序列表"
          >
            <List className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant={editor?.isActive('orderedList') ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            title="有序列表"
          >
            <ListOrdered className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant={editor?.isActive('blockquote') ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            title="引用块"
          >
            <Quote className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().setHorizontalRule().run()}
            title="插入水平分割线"
          >
            <Minus className="h-3.5 w-3.5" />
          </Button>

          <div className="h-4 w-[1px] bg-border mx-1" />

          {/* 配图与超链接 */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={addImage}
            title="插入配图"
          >
            <ImageIcon className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant={editor?.isActive('link') ? 'secondary' : 'ghost'}
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={setLink}
            title="插入超链接"
          >
            <LinkIcon className="h-3.5 w-3.5" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            disabled={isSourceMode}
            onClick={() => editor?.chain().focus().clearNodes().unsetAllMarks().run()}
            title="清除格式"
          >
            <Eraser className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* 源码 / 可视化切换按钮 */}
        <div className="flex items-center gap-1.5 pr-1">
          <Button
            type="button"
            variant={isSourceMode ? 'secondary' : 'outline'}
            size="sm"
            className="h-7 px-2.5 text-xs gap-1.5"
            onClick={handleToggleSource}
            title={isSourceMode ? '切换为所见即所得富文本编辑' : '切换为 HTML 源码编辑'}
          >
            {isSourceMode ? (
              <>
                <Eye className="h-3.5 w-3.5 text-primary" />
                <span>富文本模式</span>
              </>
            ) : (
              <>
                <FileCode className="h-3.5 w-3.5 text-primary" />
                <span>HTML 源码</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* 编辑主体区 */}
      <div className="relative flex-1 bg-background" style={{ minHeight }}>
        {isSourceMode ? (
          <Textarea
            value={sourceCode}
            onChange={handleSourceChange}
            placeholder="在此直接输入或编辑 HTML 代码..."
            className="w-full h-full min-h-[360px] p-4 font-mono text-xs leading-relaxed border-0 rounded-none focus-visible:ring-0 resize-none bg-muted/10"
          />
        ) : (
          <EditorContent
            editor={editor}
            className="w-full h-full min-h-[360px] cursor-text"
          />
        )}
      </div>

      {/* 底部统计栏 */}
      <div className="flex items-center justify-between border-t bg-muted/20 px-3 py-1.5 text-[11px] text-muted-foreground">
        <div className="flex items-center gap-2">
          <span>{isSourceMode ? 'HTML 源码模式' : 'Tiptap 所见即所得富文本引擎'}</span>
          <span>·</span>
          <span>支持多级标题、高亮引用、图片排版</span>
        </div>
        <div>
          字符数: {(value || '').length}
        </div>
      </div>
    </div>
  )
}
