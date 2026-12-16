export interface PreviewGame {
  id: number;
  name: string;
  status: string;
  statusClass: "completed" | "playing" | "want-to-play";
  rating?: string;
  icon: string;
  theme: string;
}

export interface Feature {
  icon: string;
  title: string;
  description: string;
}