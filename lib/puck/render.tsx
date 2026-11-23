import { Render } from "@puckeditor/core/rsc";
import { createConfig, type Components, type ProgramLink } from "./config";
import { parsePage, type Design } from "./model";
import type { Data } from "@puckeditor/core";
export function PuckPage({
  data,
  programs = [],
}: {
  data: unknown;
  programs?: ProgramLink[];
}) {
  const validated = parsePage(data);
  return (
    <Render
      config={createConfig({ programs })}
      data={validated as unknown as Data<Components, Design>}
    />
  );
}
