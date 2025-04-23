import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { testQuery } from './store'

testQuery()

const registrations = [
  { name: 'calendars', icon: '🗓️' },
  { name: 'events', icon: '📆' },
  { name: 'videos', icon: '🎬' },
]

const itemsCount = 7

@customElement('sai-instance')
export class Instance extends LitElement {
  static styles = [
    css`
          .data-instance {
              padding: 0.3rem;
          }
      `
  ]

  @property() id
  @property() icon

  render() {
    return html`
      <div class="data-instance">
        ${this.icon}
      </div>
    `
  }
}

@customElement('sai-registration')
export class Registration extends LitElement {
  static styles = [
    css`
          .registration {
              border: 1px solid white;
              margin: 0.15rem;
          }
      `
  ]

  @property() name
  @property() icon

  render() {
    return html`
      <div class="registration">
        ${Array.from(Array(itemsCount)).map((_, index) => html`
          <sai-instance
            id="${index}"
            icon="${this.icon}"
          ></sai-instance>
        `)}
      </div>
    `
  }
}

@customElement('sai-registry')
export class Registry extends LitElement {
  static styles = [
    css`
            :host {
                margin: 2rem;
            }
            .registry {
                display: flex;
                margin-top: 1rem;
            }
            .hexagon {
              height: 4rem;
              margin: 1rem;
              aspect-ratio: 1/cos(30deg);
              clip-path: polygon(50% -50%,100% 50%,50% 150%,0 50%);
              background: #7c4dff;
            }
        `
  ]

  render() {
    return html`
        <div class="hexagon"></div>
        <div class="registry">
          ${registrations.map((registration) => html`
            <sai-registration
              name="${registration.name}"
              icon="${registration.icon}"
            > </sai-registration>
          `)}
        </div>
      `
  }
}

@customElement('sai-domain')
export class Domain extends LitElement {
  static styles = [
    css`
          :host {
              margin: 2rem;
          }
          h3 {
            color: white;
            font-size: 1.5rem;
            font-family: "Itim", cursive;
            font-weight: 400;
            font-style: normal;
            margin: 0;
            text-align: center;
          }
          .servers {
              display: flex;
          }
      `
  ]

  @property() name
  @property() icon

  render() {
    return html`
      <h3>${this.icon} ${this.name}</h3>
      <div class="servers">
        <sai-registry></sai-registry>
        <sai-registry></sai-registry>
      </div>
    `
  }
}

const agents = [
  {
    name: 'Alice',
    icon: '👩‍🦰',
  },
  {
    name: 'Bob',
    icon: '🧔‍♂️',
  },
]

@customElement('lit-app')
export class Playground extends LitElement {
  static styles = [
    css`
            :host {
                display: flex;
            }
        `
  ]

  render() {
    return agents.map(agent => html`
        <sai-domain
          name=${agent.name}
          icon=${agent.icon}
        ></sai-domain>
      `)
  }
}
