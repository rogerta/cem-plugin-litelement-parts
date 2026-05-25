import { html, LitElement } from 'lit'
import { customElement } from 'lit/decorators.js'

@customElement('my-element')
export class MyElement extends LitElement {
  // ...

  render() {
    return [
      html`
        <!-- The main body of the element. -->
        <!-- Multiple comments are supported. -->
        <!-- Multi-line
              comments
              also work,
              with all leading and trailing space trimmed.
        -->
        <div part="body"></div>
      `,
      this.renderFooter_()
    ]
  }

  private renderFooter_() {
    return html`
      <!-- An optional part that holds the footer. -->
      <div part="footer"></div>
    `
  }

  // ...
}

@customElement('my-element2')
export class MyElement2 extends LitElement {
  // ...

  render() {
    return [
      html`
        <!-- The part that holds the header. -->
        <div part="header"></div>

        <!-- The main body of the element. -->
        <!-- Multiple comments are supported. -->
        <!-- Multi-line
              comments
              also work,
              with all leading and trailing space trimmed.
        -->
        <div part="body"></div>
      `
    ]
  }

  // ...
}