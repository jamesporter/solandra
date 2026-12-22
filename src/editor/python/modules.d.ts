declare module "*?pyodide-asset" {
  const path: string
  export default path
}
declare module "*.py" {
  const code: string
  export default code
}
