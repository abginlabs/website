/** Files by their own name, wherever the packages of the chosen version are. */
export const byName = <File>(files: Record<string, File>) =>
  new Map(
    Object.entries(files).map(([path, file]) => [
      path.slice(path.lastIndexOf("/") + 1, path.indexOf(".", path.lastIndexOf("/"))),
      file,
    ]),
  );
