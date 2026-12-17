import { loadDemo } from '@jobs/mobile-db';

type Mount = (element: HTMLElement, project: string, locale: string) => () => void;

export async function loadMobileDB(): Promise<Mount> {
  const { mount } = await loadDemo();
  return mount;
}
