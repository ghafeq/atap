/** Lets components import their own stylesheet. */
declare module "*.css";
/** The address of a stylesheet. Only the sample uses it, to switch brands. */
declare module "*.css?url" {
  const url: string;
  export default url;
}
