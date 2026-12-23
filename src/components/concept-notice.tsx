/** Marks the app as a concept on every page, above dialogs too. `styles.css` keeps pinned layouts clear of it. */
export default function ConceptNotice() {
  return (
    <aside
      aria-label="Notice"
      className="fixed inset-x-0 bottom-0 z-1400 flex h-(--concept-notice-height) items-center justify-center bg-neutral-900 px-2 text-center text-[0.8125rem] font-medium text-white"
    >
      Concept app. Not for use in real situations.
    </aside>
  );
}
