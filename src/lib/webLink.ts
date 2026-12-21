import { deflateRawSync } from "node:zlib";

const NEMO_WEB = "https://tools.iccl.inf.tu-dresden.de/nemo/";

export interface InputFile {
  name: string;
  text: string;
}

/**
 * Returns a link that opens a program and its input files in Nemo Web
 *
 * The fragment of the link is `v1.` and then the program and the files as JSON,
 * compressed with raw deflate and written in base64url.
 */
export function webLink(program: string, files: InputFile[]): string {
  const workspace = JSON.stringify({
    program,
    files: files.map(({ name, text }) => [name, text]),
  });
  return `${NEMO_WEB}#v1.${deflateRawSync(workspace, { level: 9 }).toString("base64url")}`;
}
