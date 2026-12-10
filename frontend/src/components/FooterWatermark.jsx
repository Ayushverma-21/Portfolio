export default function FooterWatermark({ text = 'AYUSH VERMA' }) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines = words.length ? words : ['AYUSH', 'VERMA'];

  const renderLines = () =>
    lines.map((line, index) => (
      <span key={`${line}-${index}`} className="footer-watermark__line">
        {line}
      </span>
    ));

  return (
    <div aria-hidden="true" data-footer-watermark className="footer-watermark">
      <span className="footer-watermark__base">{renderLines()}</span>
      <span aria-hidden="true" data-footer-spotlight className="footer-watermark__spotlight">
        {renderLines()}
      </span>
    </div>
  );
}
