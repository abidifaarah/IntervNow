import { notFound } from 'next/navigation';

export default function PdfViewerPage({
  params,
}: {
  params: { fileUrl: string };
}) {
  // Decode the file URL (it gets encoded in the URL)
  const decodedFileUrl = decodeURIComponent(params.fileUrl);
  
  if (!decodedFileUrl) {
    return notFound();
  }

  return (
    <div className="h-screen w-full bg-gray-100 p-4">
      <div className="bg-white rounded-lg shadow-lg h-full">
        <iframe 
          src={decodedFileUrl}
          className="w-full h-full"
          frameBorder="0"
        >
          <p>Your browser does not support PDFs. 
            <a href={decodedFileUrl}>Download the PDF</a> instead.
          </p>
        </iframe>
      </div>
    </div>
  );
}