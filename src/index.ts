export default abstract class BaseComponent {
  abstract element: HTMLElement;

  /**
   * Ajoute l'élément dans le DOM (synchrone), puis appelle `onInit`
   * @param parent Si pas d'élément spécifié le body est pris par défaut
   * @returns Le composant, pour permettre le chaînage
   */
  public render(parent?: HTMLElement | BaseComponent): this {
    const target =
      parent instanceof Node ? parent : (parent?.element ?? document.body);
    target.appendChild(this.element);
    this.onInit();
    return this;
  }

  /**
   * Appelée par `render()` juste après l'ajout de l'élément dans le DOM.
   * À surcharger (méthode) ou à affecter (`this.onInit = () => {...}`).
   */
  public onInit(): void {}

  /**
   * Appelée par `remove()` juste avant le retrait de l'élément du DOM.
   * Permet de libérer écouteurs, timers, observers...
   */
  public onDestroy(): void {}

  /**
   * Retire l'élément du DOM (synchrone) après avoir appelé `onDestroy`.
   */
  public remove(): void {
    this.onDestroy();
    this.element.remove();
  }

  /**
   * Retire tous les enfants de l'élément (synchrone)
   */
  public removeChildren(): void {
    this.element.replaceChildren();
  }

  /**
   * Met à jour une classe CSS de l'élément du composant
   * @param className Classe CSS
   * @param add `true` : ajoute, `false` : retire, absent : bascule (toggle)
   * @returns `true` si la classe est présente après l'appel
   */
  public classListUpdate(className: string, add?: boolean): boolean;
  /**
   * Met à jour une classe CSS de l'élément spécifié
   * @param element Élément HTML ciblé
   * @param className Classe CSS
   * @param add `true` : ajoute, `false` : retire, absent : bascule (toggle)
   * @returns `true` si la classe est présente après l'appel
   */
  public classListUpdate(
    element: HTMLElement,
    className: string,
    add?: boolean,
  ): boolean;
  public classListUpdate(
    elementOrClassName: HTMLElement | string,
    classNameOrAdd?: string | boolean,
    add?: boolean,
  ): boolean {
    if (typeof elementOrClassName === 'string') {
      return this.element.classList.toggle(
        elementOrClassName,
        classNameOrAdd as boolean | undefined,
      );
    }
    return elementOrClassName.classList.toggle(classNameOrAdd as string, add);
  }

  /**
   * Permet d'attendre qu'un élément HTML soit présent dans le DOM
   * @param itemId Id de l'élément HTML
   * @param timeoutMs Délai maximal d'attente ; sans délai, l'attente est illimitée
   * @returns L'élément, ou `null` si le délai est dépassé
   */
  public waitForRendering(
    itemId: string,
    timeoutMs?: number,
  ): Promise<HTMLElement | null> {
    return new Promise((resolve) => {
      const existing = document.getElementById(itemId);
      if (existing) {
        resolve(existing);
        return;
      }
      let timer: ReturnType<typeof setTimeout> | undefined;
      const observer = new MutationObserver(() => {
        const element = document.getElementById(itemId);
        if (element) {
          observer.disconnect();
          clearTimeout(timer);
          resolve(element);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
      if (timeoutMs !== undefined) {
        timer = setTimeout(() => {
          observer.disconnect();
          resolve(null);
        }, timeoutMs);
      }
    });
  }
}
