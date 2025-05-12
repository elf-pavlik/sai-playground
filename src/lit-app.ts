import { LitElement, html, css } from 'lit'
import { customElement, property } from 'lit/decorators.js'
import { SignalWatcher, signal } from '@lit-labs/signals';
import { agents, apps, grants } from './data'
import { interop } from './data/interop'
import { testQuery } from './store'

testQuery()

console.log(filterAgentGrant((apps.solical)))
const endUser = signal(agents.bob)
const application = signal(apps.solical)
const agentGrants = signal(filterAgentGrant(endUser.get()))
const applicationGrants = signal(filterAgentGrant(application.get()))
const allowList = signal([] as string[])

type Grant = typeof grants[number]
type Agent = typeof agents[string]

function filterAgentGrant(agent: Agent): Grant[] {
  return grants.filter(grant => grant.grantee === agent.id)
}

function findUpstreamGrant(grant: Grant): Grant | undefined {
  return grants.find(g =>
    g.hasDataRegistration === grant.hasDataRegistration
    && grant.grantedBy === g.grantee
  )
}

function determineDelegationChain(grant: Grant): Grant[] {
  const chain: Grant[] = [];
  let current: Grant | undefined = grant;

  while (current) {
    if (current.grantedBy === grant.dataOwner) break;
    current = findUpstreamGrant(current);
    if (current) chain.unshift(current);
  }

  return chain;
}

function findApplicableGrant(instanceId: string, registrationId: string, endUser: Agent): Grant | undefined {
  // TODO: what if more grants match?
  const grant = grants.find(grant => grant.hasDataRegistration === registrationId && grant.grantee === endUser.id)
  if (!grant) return
  if (grant[interop.scopeOfGrant] === interop.AllFromRegistry) return grant
  if (grant[interop.scopeOfGrant] === interop.SelectedFromRegistry) {
    if (grant?.[interop.hasDataInstance].includes(instanceId)) return grant
  }
}
function calculateAllowList(grant: Grant, endUser: Agent): string[] {
  const registration = Object.values(agents).flatMap(agent => Object.values(agent.storage)).flatMap(storage => Object.values(storage.registration)).find(reg => reg.id === grant.hasDataRegistration)
  if (!registration) return []

  return registration.instances.filter(instance => findApplicableGrant(instance, registration.id, endUser)?.id === grant.id)
}

function selectGrant(grant: Grant): void {
  const newAllowList = calculateAllowList(grant, application.get())
  allowList.set(newAllowList)
}

function selectAgent(agent: Agent): void {
  endUser.set(agent)
  agentGrants.set(filterAgentGrant(agent))
  allowList.set([])
}

function selectApplication(app: Agent): void {
  application.set(app)
  applicationGrants.set(filterAgentGrant(app))
  allowList.set([])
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
          .servers {
              display: flex;
          }
      `
  ]

  @property() agent: string | undefined

  render() {
    const agentData = Object.values(agents).find(a => a.id === this.agent)
    return html`
      <sai-agent
        .agent=${agentData}
      ></sai-agent>
      <div class="servers">
        ${Object.values(agentData?.storage || {}).map(storage => html`
          <sai-registry id="${storage.id}"></sai-registry>
        `)}
      </div>
    `
  }
}

@customElement('sai-agent')
export class AgentComponent extends LitElement {

  static styles = [
    css`
          :host {
              display: block;
              text-align: center;
              font-size: 1.5rem;
              padding: 0.5rem;
          }
          :host([selected]) {
              color: green;
          }
    `
  ]

  @property() agent?: { id: string, name: string, icon: string }
  @property({ type: Boolean, reflect: true }) selected: boolean = false

  render() {
    if (!this.agent) return
    return html`
      ${this.agent.icon} ${this.agent.name}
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
        width: 9rem;
      }
      :host(.interactive:hover) {
        border-color: green;
        cursor: pointer;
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
    const grantee = [...Object.values(agents), ...Object.values(apps)].find(agent => agent.id === this.grant[interop.grantee])!
    const grantedBy = Object.values(agents).find(agent => agent.id === this.grant[interop.grantedBy])!
    const storage = Object.values(agents).flatMap(agent => Object.values(agent.storage)).find(storage => storage.id === this.grant[interop.registry])!
    return html`
      <ul>
        <li><em>grantee:</em> ${grantee.icon} ${grantee.name}</li>
        <li><em>grantedBy:</em> ${grantedBy.icon} ${grantedBy.name}</li>
        <li><em>owner:</em> ${dataOwner.icon} ${dataOwner.name}</li>
        <li><em>storage:</em> ${storage.name}</li>
      </ul>
    `
  }
}

@customElement('lit-app')
export class PlaygroundComponent extends SignalWatcher(LitElement) {
  static styles = [
    css`
    .agents {
      display: flex;
    }
    .grants {
      display: flex;
      margin: 1rem 0;
    }
    #delegation {
      display: flex;
    }
    #chain {
      display: flex;
      flex-direction: column;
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
      <div class="agents">
        ${Object.values(apps).map(app => html`
          <sai-agent
            @click=${() => selectApplication(app)}
            .agent=${app}
            .selected=${application.get().id === app.id}
          ></sai-agent>
        `)}
      </div>
      <div class="grants">
        ${applicationGrants.get().map(grant => html`
          <sai-grant
            @click=${() => selectGrant(grant)}
            class="interactive"
            .grant=${grant}
          ></sai-grant>
        `)}
      </div>
      <div class="agents">
        ${Object.values(agents).map(agent => html`
          <sai-agent
            @click=${() => selectAgent(agent)}
            .agent=${agent}
            .selected=${endUser.get().id === agent.id}
          ></sai-agent>
        `)}
      </div>
      <div class="grants">
        ${agentGrants.get().map(grant => html`
          <sai-grant
            @click=${() => selectGrant(grant)}
            class="interactive"
            .grant=${grant}
          ></sai-grant>
        `)}
      </div>
      <div id="delegation">
        ${agentGrants.get().map(grant => html`
          <div id="chain">
            ${determineDelegationChain(grant).map(g => html`
              <sai-grant
                @click=${() => selectGrant(g)}
                class="interactive"
                .grant=${g}
              ></sai-grant>
            `)}
          </div>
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
