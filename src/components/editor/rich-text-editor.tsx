"use client";
import { useState } from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import { ClassicEditor, Essentials, Paragraph, Bold, Italic, Heading, Link, List, Table, TableToolbar, BlockQuote, Alignment, Image, ImageToolbar, ImageCaption, ImageStyle, ImageResize } from "ckeditor5";
import "ckeditor5/ckeditor5.css";
import { MediaPicker } from "@/components/media/media-picker";

export function RichTextEditor({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const [editorInstance, setEditorInstance] = useState<any>(null);
  function insertImage(url: string) {
    if (!editorInstance) return;
    editorInstance.model.change((writer: any) => {
      const imageElement = writer.createElement("imageBlock", { src: url });
      editorInstance.model.insertContent(imageElement, editorInstance.model.document.selection);
    });
  }
  return <div className="rich-editor">
    <div className="editor-media-toolbar"><span>Content editor</span><MediaPicker compact onSelect={insertImage}/></div>
    <CKEditor editor={ClassicEditor} data={value || ""} config={{
      licenseKey: process.env.NEXT_PUBLIC_CKEDITOR_LICENSE_KEY || "GPL",
      plugins: [Essentials, Paragraph, Bold, Italic, Heading, Link, List, Table, TableToolbar, BlockQuote, Alignment, Image, ImageToolbar, ImageCaption, ImageStyle, ImageResize],
      toolbar: ["undo", "redo", "|", "heading", "|", "bold", "italic", "|", "link", "bulletedList", "numberedList", "|", "alignment", "insertTable", "blockQuote"],
      table: { contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"] },
      image: { toolbar: ["toggleImageCaption", "imageTextAlternative", "imageStyle:inline", "imageStyle:block", "imageStyle:side", "resizeImage"] },
      placeholder: "Write your page content here…",
    }} onReady={editor => setEditorInstance(editor)} onChange={(_, editor) => onChange(editor.getData())} />
  </div>;
}
