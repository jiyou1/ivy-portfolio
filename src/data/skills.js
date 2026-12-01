import {
  ChatBubbleCheck, ChatLines, CodeBrackets, Cube, CursorPointer, FrameSimple,
  Group, Play, TaskList, ViewGrid, Wind,
} from "iconoir-react";

export const SKILL_ROWS = [
  ["Design", [
    ["Design Systems", ViewGrid],
    ["Wireframing", FrameSimple],
    ["Prototyping", Play],
    ["Interaction Design", CursorPointer],
    ["3D Design", Cube],
  ]],
  ["Research", [
    ["User Interviews", ChatLines],
    ["Affinity Mapping", Group],
    ["Usability Testing", TaskList],
    ["Stakeholder Interviews", ChatBubbleCheck],
  ]],
  ["Frontend", [
    ["React", CodeBrackets],
    ["Tailwind CSS", Wind],
  ]],
];
