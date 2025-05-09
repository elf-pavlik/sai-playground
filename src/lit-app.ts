import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SignalWatcher, signal } from '@lit-labs/signals';
import { agents, grants } from './data'
import { interop } from './data/interop'
import { testQuery } from './store'

testQuery()

const allowList = signal([])

type Grant = typeof grants[number]

function findApplicableGrant(instanceId: string, registrationId: string): Grant | undefined {
  // TODO: what if more grants match?
  const grant = grants.find(grant => grant.hasDataRegistration === registrationId)
  if (!grant) return
  if (grant[interop.scopeOfGrant] === interop.AllFromRegistry) return grant
  if (grant[interop.scopeOfGrant] === interop.SelectedFromRegistry) {
    if (grant?.[interop.hasDataInstance].includes(instanceId)) return grant
  }
}
function calculateAllowList(grant: Grant): string[] {
  const registration = Object.values(agents).flatMap(agent => Object.values(agent.storage)).flatMap(storage => Object.values(storage.registration)).find(reg => reg.id === grant.hasDataRegistration)
  if (!registration) return []

  return registration.instances.filter(instance => findApplicableGrant(instance, registration.id)?.id === grant.id)
}

function selectGrant(grant: Grant): void {
  const newAllowList = calculateAllowList(grant)
  allowList.set(newAllowList)
}

const registrations = {
  calendar: { icon: '🗓️' },
  event: { icon: '📆' },
  video: { icon: '🎬' },
}

@customElement('sai-instance')
export class InstanceComponent extends LitElement {
  static styles = [
    css`
          :host([allowed]) {
              background: green;
          }
          .data-instance {
              padding: 0.3rem;
          }
      `
  ]

  @property() icon: string | undefined
  @property({ type: Boolean, reflect: true }) allowed: boolean = false

  render() {
    return html`
      <div class="data-instance">
        ${this.icon}
      </div>
    `
  }
}

@customElement('sai-registration')
export class RegistrationComponent extends SignalWatcher(LitElement) {
  static styles = [
    css`
          .registration {
              border: 1px solid white;
              margin: 0.15rem;
              display: flex;
              flex-direction: column;
              /* height: 100%; */
              height: 15rem;
          }
      `
  ]

  @property() name: string | undefined
  @property() count: { size: numer, instances: string[] } | undefined

  render() {
    return html`
      <div class="registration">
        ${this.data.instances.map((id) => html`
          <sai-instance
            .allowed=${allowList.get().includes(id)}
            id="${id}"
            icon="${registrations[this.name].icon}"
          ></sai-instance>
        `)}
      </div>
    `
  }
}

@customElement('sai-registry')
export class RegistryComponent extends LitElement {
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
              text-align: center;
              line-height: 4rem;
            }
        `
  ]

  render() {
    const storage = Object.values(agents).flatMap(a => Object.values(a.storage)).find(s => s.id === this.id)
    return html`
        <div class="hexagon">${storage?.name}</div>
        <div class="registry">
          ${Object.entries(storage?.registration).map(([name, registration]) => html`
            <span>${registration.name}</span>
            <sai-registration
              name="${name}"
              .data="${registration}"
            > </sai-registration>
          `)}
        </div>
      `
  }
}

@customElement('sai-domain')
export class DomainComponent extends LitElement {
  static styles = [
    css`
          :host {
              margin: 2rem;
          }
          h3 {
            font-size: 1.5rem;
            margin: 0;
            text-align: center;
          }
          .servers {
              display: flex;
          }
      `
  ]

  @property() agent: string | undefined

  render() {
    const agentData = Object.values(agents).find(a => a.id === this.agent)
    return html`
      <h3>${agentData?.icon} ${agentData?.name}</h3>
      <div class="servers">
        ${Object.values(agentData?.storage || {}).map(storage => html`
          <sai-registry id="${storage.id}"></sai-registry>
        `)}
      </div>
    `
  }
}

@customElement('sai-grant')
export class GrantComponent extends LitElement {

  static styles = [
    css`
      :host {
        padding: 1rem;
        border: 1px solid;
        border-radius: 0.5rem;
        user-select: none;
      }
      :host(:hover) {
        border-color: green;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 0;
      }
      em {
        font-size: 0.8rem;
      }
    `
  ]

  @property() grant?: { id: string }

  render() {
    if (!this.grant) return
    const dataOwner = Object.values(agents).find(agent => agent.id === this.grant[interop.dataOwner])!
    const grantee = Object.values(agents).find(agent => agent.id === this.grant[interop.grantee])!
    const storage = Object.values(agents).flatMap(agent => Object.values(agent.storage)).find(storage => storage.id === this.grant[interop.registry])!
    return html`
      <ul>
        <li><em>owner:</em> ${dataOwner.icon} ${dataOwner.name}</li>
        <li><em>grantee:</em> ${grantee.icon} ${grantee.name}</li>
        <li><em>storage:</em> ${storage.name}</li>
      </ul>
    `
  }
}

@customElement('lit-app')
export class PlaygroundComponent extends LitElement {
  static styles = [
    css`
    #grants {
      display: flex;
    }
    #domains {
      display: flex;
    }
    sai-grant {
      margin: 0 0.5rem;
    }
    `
  ]

  render() {
    return html`
      <div id="grants">
        ${grants.map(grant => html`
          <sai-grant
            @click=${() => selectGrant(grant)}
            .grant=${grant}
          ></sai-grant>
        `)}
      </div>
      <div id="domains">
        ${Object.values(agents).map(agent => html`
          <sai-domain
            agent="${agent.id}"
          ></sai-domain>
        `)}
      </div>
    `
  }
}
