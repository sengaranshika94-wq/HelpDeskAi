export default function LoadingSpinner({ text = "Loading..." }) {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p role="status" className="t-shimmer text-sm" data-text={text}>{text}</p>
      </div>
    </div>
  );
}
