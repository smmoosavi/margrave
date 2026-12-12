declare module 'detective-typescript' {
  function detective(source: string): string[];
  namespace detective {
    function tsx(source: string): string[];
  }
  export default detective;
}
