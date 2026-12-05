import projects from "../../../brain/projects.md";
import publicX from "../../../brain/public_x_memory.md";
import recent from "../../../brain/recent_memory.md";
import schema from "../../../brain/SCHEMA.md";
import tech from "../../../brain/tech_stack.md";
import views from "../../../brain/views.md";
import voice from "../../../brain/voice.md";

/** Public brain files shipped with the Worker. A filled file, including a sourced draft, ships as written. A file that itself still says WAITING FOR LUKE stays unknown. */
export const BRAIN_CONTEXT = [schema, recent, publicX, tech, projects, voice, views].join("\n\n");
