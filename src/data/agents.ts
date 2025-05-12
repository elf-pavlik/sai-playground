const snippet = {
  acme: {
    id: 'https://acme.example',
    name: 'ACME',
    icon: '🏢',
    storage: {
      rnd: {
        id: 'https://rnd.acme.example/',
        name: 'rnd',
        registration: {
          calendar: { size: 5 },
          event: { size: 4 },
          video: { size: 7 },
        },
      },
      hr: {
        id: 'https://hr.acme.example/',
        name: 'hr',
        registration: {
          calendar: { size: 6 },
          event: { size: 5 },
          video: { size: 4 },
        },
      },
    }
  },
  alice: {
    id: 'https://alice.example',
    name: 'Alice',
    icon: '👩‍🦰',
    storage: {
      home: {
        id: 'https://home.alice.example/',
        name: 'home',
        registration: {
          calendar: { size: 6 },
          event: { size: 8 },
          video: { size: 5 },
        },
      },
      work: {
        id: 'https://work.alice.example/',
        name: 'work',
        registration: {
          calendar: { size: 3 },
          event: { size: 5 },
          video: { size: 7 },
        },
      },
    }
  },
  bob: {
    id: 'https://bob.example',
    name: 'Bob',
    icon: '🧔‍♂️',
    storage: {
      pod: {
        id: 'https://pod.bob.example/',
        name: 'pod',
        registration: {
          calendar: { size: 5 },
          event: { size: 8 },
          video: { size: 6 },
        },
      },
    }
  },
}

export const agents = Object.fromEntries(
  Object.entries(snippet).map(([agentKey, agent]) => [
    agentKey,
    {
      ...agent,
      storage: Object.fromEntries(
        Object.entries(agent.storage).map(([storageKey, storage]) => [
          storageKey,
          {
            ...storage,
            registration: Object.fromEntries(
              Object.entries(storage.registration).map(([name, data]) => {
                const id = `${storage.id}${name}/`
                return [
                  name,
                  {
                    ...data,
                    id,
                    instances: [...Array(data.size)].map((_, index) => `${id}${index}`)
                  }
                ]
              })
            )
          }
        ])
      )
    }
  ])
)
