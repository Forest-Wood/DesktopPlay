import { DEFAULT_PET, GPT_PET, GPT_DRAGON_PET, GEMINI_PETS } from '../shared/defaults';
import type { PetAsset } from '../shared/types';

// Each sheet has one action per row and four poses per action. Some rows
// already return to rest in the fourth pose; the others retrace their steps.
interface ActionSheet { file: string; forwardRow: number | null }
const SHEETS = new Map<string, ActionSheet>([
  [DEFAULT_PET.url, { file: 'whale', forwardRow: 0 }],
  [GPT_PET.url, { file: 'gpt', forwardRow: 1 }],
  [GPT_DRAGON_PET.url, { file: 'gpt-dragon-v2', forwardRow: 2 }],
  [GEMINI_PETS.classic.url, { file: 'gemini-classic', forwardRow: null }],
  [GEMINI_PETS.sketch.url, { file: 'gemini-sketch', forwardRow: null }],
]);
const FORWARD = [[0, 300], [1, 180], [2, 330], [3, 420]] as const;
const ROUND_TRIP = [[0, 280], [1, 150], [2, 180], [3, 300], [2, 170], [1, 140], [0, 300]] as const;

export class PetIdleActions {
  private skin?: ActionSheet;
  private sheet?: HTMLImageElement;
  private enabled = false;
  private timer?: number;
  private remaining: number[] = [];
  private previous = -1;
  private readonly layer: HTMLElement;

  constructor(private readonly stage: HTMLElement) {
    this.layer = stage.querySelector<HTMLElement>('.pet-action')!;
  }

  update(pet: PetAsset, idle: boolean) {
    const skin = pet.isCustom ? undefined : SHEETS.get(pet.url);
    const enabled = !!skin && idle;
    if (this.skin === skin && this.enabled === enabled) return;
    this.stop();
    if (skin !== this.skin) {
      this.sheet?.remove();
      this.sheet = undefined;
      this.remaining = [];
      this.previous = -1;
    }
    this.skin = skin;
    this.enabled = enabled;
    if (!skin || !enabled) return;
    if (this.sheet) {
      if (this.sheet.complete && this.sheet.naturalWidth) this.schedule();
      return;
    }
    const sheet = document.createElement('img');
    sheet.alt = '';
    sheet.draggable = false;
    sheet.onload = () => {
      if (this.sheet === sheet && this.enabled) this.schedule();
    };
    this.sheet = sheet;
    this.layer.replaceChildren(sheet);
    sheet.src = `./assets/idle/${skin.file}.webp`;
  }

  private schedule() {
    if (this.timer === undefined) this.timer = window.setTimeout(() => this.play(), 6000 + Math.random() * 9000);
  }

  private nextRow() {
    if (!this.remaining.length) this.remaining = [0, 1, 2];
    const choices = this.remaining.filter(row => row !== this.previous);
    const row = choices[Math.floor(Math.random() * choices.length)];
    this.remaining.splice(this.remaining.indexOf(row), 1);
    this.previous = row;
    return row;
  }

  private play() {
    const row = this.nextRow();
    const frames = row === this.skin!.forwardRow ? FORWARD : ROUND_TRIP;
    const duration = frames.reduce<number>((total, [, hold]) => total + hold, 0);
    this.stage.style.setProperty('--pet-action-time', `${duration}ms`);
    this.stage.dataset.action = String(row);
    const draw = (index: number) => {
      const [column, hold] = frames[index];
      this.sheet!.style.transform = `translate(${-column * 25}%, ${-row * 100 / 3}%)`;
      this.timer = window.setTimeout(() => {
        if (index + 1 < frames.length) draw(index + 1);
        else { this.stop(); this.schedule(); }
      }, hold);
    };
    draw(0);
  }

  private stop() {
    window.clearTimeout(this.timer);
    this.timer = undefined;
    delete this.stage.dataset.action;
  }

  dispose() {
    this.stop();
    this.enabled = false;
    this.sheet?.remove();
    this.sheet = undefined;
  }
}
