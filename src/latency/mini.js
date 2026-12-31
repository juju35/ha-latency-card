import { LatencyCard } from "./card.js";

export class LatencyMiniCard extends LatencyCard {
  mini = true;

  static getConfigElement() {
    const editor = LatencyCard.getConfigElement();
    editor.mini = true;
    return editor;
  }

  getGridOptions() {
    return this.open ? { columns: 12, min_columns: 6 } : { columns: 6, min_columns: 6 };
  }
}
