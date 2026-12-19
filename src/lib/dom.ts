export const find = <T extends Element>(
  selector: string,
  type: new () => T,
  root: ParentNode = document,
): T => {
  const element = root.querySelector(selector);
  if (!(element instanceof type)) throw new Error(`Missing element: ${selector}`);
  return element;
};
