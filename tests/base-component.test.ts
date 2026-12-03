import BaseComponent from '../src/index';

class TestComponent extends BaseComponent {
  element: HTMLElement;

  constructor() {
    super();
    this.element = document.createElement('div');
    this.element.textContent = 'Test Component';
    this.onInit =()=>{
      console.log('Component initialized');
    }
  }

}

describe('BaseComponent', () => {
  let testComponent: TestComponent;

  beforeEach(() => {
    testComponent = new TestComponent();
  });

  test('should render element in the DOM synchronously', () => {
    testComponent.render();
    expect(document.body.contains(testComponent.element)).toBe(true);
  });

  test('should render into a parent component', () => {
    const parent = new TestComponent();
    testComponent.render(parent);
    expect(testComponent.element.parentElement).toBe(parent.element);
  });

  test('should render into a parent from another copy of the library', () => {
    const foreignParent = { element: document.createElement('div') };
    testComponent.render(foreignParent as unknown as BaseComponent);
    expect(testComponent.element.parentElement).toBe(foreignParent.element);
  });

  test('should remove element from the DOM synchronously', () => {
    testComponent.render();
    testComponent.remove();
    expect(document.body.contains(testComponent.element)).toBe(false);
    expect(() => testComponent.remove()).not.toThrow();
  });

  test('should call onDestroy before removing the element', () => {
    let connectedOnDestroy = false;
    testComponent.onDestroy = () => {
      connectedOnDestroy = testComponent.element.isConnected;
    };
    testComponent.render();
    testComponent.remove();
    expect(connectedOnDestroy).toBe(true);
    expect(testComponent.element.isConnected).toBe(false);
  });

  test('should remove all children synchronously', () => {
    const child = new TestComponent().render(testComponent);
    testComponent.element.appendChild(document.createElement('span'));
    testComponent.removeChildren();
    expect(testComponent.element.childNodes.length).toBe(0);
    expect(child.element.isConnected).toBe(false);
  });

  test('should call onInit synchronously after insertion', () => {
    let connectedOnInit = false;
    testComponent.onInit = () => {
      connectedOnInit = testComponent.element.isConnected;
    };
    testComponent.render();
    expect(connectedOnInit).toBe(true);
  });

  test('should call onInit overridden as a method', () => {
    class MethodComponent extends BaseComponent {
      element = document.createElement('div');
      initialized = false;
      onInit(): void {
        this.initialized = true;
      }
    }
    expect(new MethodComponent().render().initialized).toBe(true);
  });

  test('should return the component from render', () => {
    expect(testComponent.render()).toBe(testComponent);
  });

  test('should update class list correctly', () => {
    const element = testComponent.element;
    testComponent.classListUpdate(element, 'test-class', true);
    expect(element.classList.contains('test-class')).toBe(true);
    testComponent.classListUpdate(element, 'test-class', true);
    expect(element.classList.contains('test-class')).toBe(true);
    testComponent.classListUpdate(element, 'test-class', false);
    expect(element.classList.contains('test-class')).toBe(false);
    testComponent.classListUpdate(element, 'test-class', false);
    expect(element.classList.contains('test-class')).toBe(false);
  });

  test('should toggle class when add is omitted', () => {
    const element = document.createElement('span');
    expect(testComponent.classListUpdate(element, 'test-class')).toBe(true);
    expect(element.classList.contains('test-class')).toBe(true);
    expect(testComponent.classListUpdate(element, 'test-class')).toBe(false);
    expect(element.classList.contains('test-class')).toBe(false);
  });

  test('should target component element when element is omitted', () => {
    const classList = testComponent.element.classList;
    testComponent.classListUpdate('active', true);
    expect(classList.contains('active')).toBe(true);
    testComponent.classListUpdate('active', false);
    expect(classList.contains('active')).toBe(false);
    testComponent.classListUpdate('active');
    expect(classList.contains('active')).toBe(true);
    testComponent.classListUpdate('active');
    expect(classList.contains('active')).toBe(false);
  });

  test('should wait for element to be rendered in the DOM', async () => {
    const elementId = 'testElementId';
    const element = document.createElement('div');
    element.id = elementId;
    setTimeout(() => {
      document.body.appendChild(element);
    }, 100);
    const result = await testComponent.waitForRendering(elementId);
    expect(result).toBe(element);
  });

  test('should resolve null when waitForRendering times out', async () => {
    const result = await testComponent.waitForRendering('neverRendered', 50);
    expect(result).toBeNull();
  });
});
