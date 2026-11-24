import { createContentConfig, type ContentComponents } from "../content-templates/config";
import { contentPage } from "../content-templates/model";
import { Render } from "@puckeditor/core/rsc";
import { type ProgramLink } from "./config";
import type { Data } from "@puckeditor/core";
export function PuckPage({
  data,
  programs = [],
}: {
  data: unknown;
  programs?: ProgramLink[];
}) {
  const validated = contentPage(data);
  return (
    <Render
      config={createContentConfig({ programs })}
      data={validated as unknown as Data<ContentComponents>}
    />
  );
}
