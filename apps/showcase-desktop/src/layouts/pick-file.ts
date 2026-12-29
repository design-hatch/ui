/** 让人选一个文件，没选是 undefined。装进桌面外壳后换成系统的打开面板 */
export const pickFile = () =>
  new Promise<File | undefined>((done) => {
    const input = document.createElement("input");
    input.type = "file";
    input.onchange = () => done(input.files?.[0]);
    input.oncancel = () => done(undefined);
    input.click();
  });
