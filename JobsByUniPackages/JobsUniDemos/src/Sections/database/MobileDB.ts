import { loadDemo } from '@jobs/mobile-db';

type Mount = Awaited<ReturnType<typeof loadDemo>>['mount'];

export async function loadMobileDB(): Promise<Mount> {
  const { mount } = await loadDemo();
  return mount;
}

export function mountLocalizedDatabase(container: HTMLElement, mount: Mount, language: string) {
  let requested = language;
  let closed = false;

  function createView(tag: string) {
    const element = document.createElement('div');
    const position = { account: 'A', page: 0 };
    function remember(event: Event) {
      const { verified, account, page } = (event as CustomEvent).detail;
      // 压测报告没有页码，保留真实账号的列表位置。
      if (verified && Number.isSafeInteger(page)) {
        position.account = account;
        position.page = page;
      }
    }
    element.addEventListener('jobs-mobile-db', remember);
    const dispose = mount(element, 'UniApp', tag);
    const root = element.shadowRoot!;
    const observer = new MutationObserver(refresh);
    // 成功事件先于按钮解锁，失败时也要等操作结束再处理切换。
    observer.observe(root, { subtree: true, attributes: true, attributeFilter: ['aria-busy'] });
    return {
      tag, element, position, root,
      close() {
        observer.disconnect();
        element.removeEventListener('jobs-mobile-db', remember);
        dispose();
      },
    };
  }

  let current = createView(language);
  container.append(current.element);
  let pending: ReturnType<typeof createView> | undefined;

  function refresh() {
    if (closed || (pending ?? current).root.querySelector('[aria-busy="true"]')) return;
    if (pending && pending.tag !== requested) {
      pending.close();
      pending = undefined;
    }
    if (current.tag === requested) {
      current.element.inert = false;
      return;
    }
    if (!pending) {
      // 新语言在离屏视图完成只读恢复，避免先露出默认账号 A 的数据。
      current.element.inert = true;
      pending = createView(requested);
      return;
    }
    const { root, position } = pending;
    // 读取失败时没有成功事件，仍要保留用户选中的账号。
    const selected = current.root.querySelector('[data-action="B"][aria-pressed="true"]') ? 'B' : 'A';
    const targetPage = current.position.account === selected ? current.position.page : 0;
    const account = root.querySelector<HTMLButtonElement>('[data-action="B"][aria-pressed="false"]');
    const next = root.querySelector<HTMLButtonElement>('[data-action="next"]');
    if (selected === 'B' && account) {
      account.click();
      return;
    }
    if (position.page < targetPage && next && !next.disabled) {
      next.click();
      return;
    }
    current.close();
    container.replaceChildren(pending.element);
    current = pending;
    pending = undefined;
  }

  return {
    setLanguage(tag: string) {
      requested = tag;
      refresh();
    },
    close() {
      closed = true;
      pending?.close();
      current.close();
    },
  };
}
