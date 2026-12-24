/** The `head` of a page, which names it in the browser tab and to screen readers. */
export const createHead = (title: string) => () => ({ meta: [{ title: `${title} | Anywhere Fitness` }] });
