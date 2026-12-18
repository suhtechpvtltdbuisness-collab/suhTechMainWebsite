import { mergeSection } from "./mergeContent";
import { getPageContent } from "./suhApi";

/** Server components: one section from Page content → Other sections. */
export async function getSection(name) {
  return mergeSection(name, await getPageContent("sections"));
}
