const editStartValues = new WeakMap<HTMLInputElement, string>();
const editingInputs = new WeakSet<HTMLInputElement>();
const rollingBackInputs = new WeakSet<HTMLInputElement>();
const nativeValueDescriptor = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

if (nativeValueDescriptor?.get && nativeValueDescriptor.set) {
  Object.defineProperty(HTMLInputElement.prototype, 'value', {
    configurable: nativeValueDescriptor.configurable,
    enumerable: nativeValueDescriptor.enumerable,
    get(this: HTMLInputElement) {
      return nativeValueDescriptor.get?.call(this) ?? '';
    },
    set(this: HTMLInputElement, value: string) {
      if (this.type === 'number' && document.activeElement === this && editingInputs.has(this) && !rollingBackInputs.has(this)) {
        return;
      }
      nativeValueDescriptor.set?.call(this, value);
    }
  });
}

function isNumericInput(target: EventTarget | null): target is HTMLInputElement {
  return target instanceof HTMLInputElement
    && target.type === 'number'
    && target.dataset.allowInvalidInput !== 'true';
}

function isTemporarilyInvalid(input: HTMLInputElement): boolean {
  return input.value.trim() === ''
    || input.validity.badInput
    || input.validity.rangeUnderflow
    || input.validity.rangeOverflow
    || !Number.isFinite(input.valueAsNumber);
}

function getInputLocator(input: HTMLInputElement): () => HTMLInputElement | null {
  if (input.id) {
    const id = input.id;
    return () => document.getElementById(id) as HTMLInputElement | null;
  }

  const attributes = Array.from(input.attributes)
    .filter(attribute => attribute.name.startsWith('data-'))
    .map(attribute => `[${attribute.name}="${attribute.value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"]`)
    .join('');
  const scope = input.parentElement?.closest('[id]') as HTMLElement | null;

  if (attributes) {
    const selector = `input[type="number"]${attributes}`;
    return () => {
      const candidates = (scope || document).querySelectorAll<HTMLInputElement>(selector);
      return candidates.length === 1 ? candidates[0] : null;
    };
  }

  const root = scope || document.body;
  const path: number[] = [];
  let node: Element | null = input;

  while (node && node !== root) {
    const parent: Element | null = node.parentElement;
    if (!parent) return () => null;
    path.unshift(Array.prototype.indexOf.call(parent.children, node));
    node = parent;
  }

  return () => {
    let current: Element | null = root;
    for (const index of path) {
      current = current?.children.item(index) || null;
    }
    return current instanceof HTMLInputElement ? current : null;
  };
}

function preserveInputAfterRender(input: HTMLInputElement, value: string): void {
  const locator = getInputLocator(input);

  queueMicrotask(() => {
    let replacement = locator();
    if (!input.isConnected && replacement?.isConnected) {
      replacement.replaceWith(input);
    }

    if (!input.isConnected) return;
    if (input.value !== value) input.value = value;
    if (document.activeElement !== input) input.focus({ preventScroll: true });
  });
}

function rollbackInvalidEdit(input: HTMLInputElement): void {
  const startValue = editStartValues.get(input);
  if (startValue === undefined) return;

  editingInputs.delete(input);
  rollingBackInputs.add(input);
  input.value = startValue;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  rollingBackInputs.delete(input);
}

document.addEventListener('focusin', event => {
  if (!isNumericInput(event.target)) return;

  event.target.inputMode = 'decimal';
  if (!editingInputs.has(event.target)) {
    editStartValues.set(event.target, event.target.value);
    editingInputs.add(event.target);
  }
}, true);

document.addEventListener('input', event => {
  if (!isNumericInput(event.target) || rollingBackInputs.has(event.target)) return;

  const input = event.target;
  if (isTemporarilyInvalid(input)) {
    event.stopImmediatePropagation();
    return;
  }

  preserveInputAfterRender(input, input.value);
}, true);

document.addEventListener('change', event => {
  if (isNumericInput(event.target) && isTemporarilyInvalid(event.target)) {
    event.stopImmediatePropagation();
  }
}, true);

document.addEventListener('keydown', event => {
  if (event.key !== 'Enter' || !isNumericInput(event.target)) return;

  const input = event.target;
  if (isTemporarilyInvalid(input) || input.validity.rangeUnderflow || input.validity.rangeOverflow) {
    rollbackInvalidEdit(input);
  } else {
    editStartValues.set(input, input.value);
    editingInputs.delete(input);
  }
}, true);

document.addEventListener('focusout', event => {
  if (!isNumericInput(event.target)) return;

  const input = event.target;
  queueMicrotask(() => {
    if (document.activeElement === input) return;

    if (isTemporarilyInvalid(input) || input.validity.rangeUnderflow || input.validity.rangeOverflow) {
      rollbackInvalidEdit(input);
    } else {
      editStartValues.set(input, input.value);
      editingInputs.delete(input);
    }
  });
}, true);
