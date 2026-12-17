/** Splits text into words that can slide up out of a mask. Keeps natural wrapping on small screens. */
export default function MaskText({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          <span className="wmask">
            <span data-mask>{w}</span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}
