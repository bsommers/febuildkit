# framekit documentation

Central hub for **users** (app teams adopting framekit), **frontend engineers** (extending the kit), and **system** docs (architecture, package contract, threat model).

**GitHub Pages:** [bsommers.github.io/febuildkit](https://bsommers.github.io/febuildkit/) · [Examples gallery](https://bsommers.github.io/febuildkit/examples-gallery.html) · [Live playground](https://bsommers.github.io/febuildkit/gallery/) · local entry [index.html](index.html)

## Reading order

### New to framekit

1. [Purpose](purpose.md) — why it exists, goals, non-goals, threat model  
2. [Getting started](GETTING_STARTED.md) — clone, verify, first StyleObject  
3. [User guide](user-guide/README.md) — adopt in apps, day-to-day usage  
4. [How-to](how-to.md) — copy-paste recipes  

### Integrating into applications

5. [User guide · New applications](user-guide/03-new-applications.md) — `create-app` and greenfield Vite/React  
6. [User guide · Existing applications](user-guide/04-existing-applications.md) — drop-in without a rewrite  
7. [Running / package surface](running.md) — exports and peer deps  
8. Walkthroughs: [vanilla](examples/vanilla.md) · [React](examples/react.md) · [Vue](examples/vue.md) · [Solid](examples/solid.md) · [Chakra](examples/chakra.md) · [widgets](examples/widgets.md) · [puzzle](examples/puzzle.md) · [DAG pack](dag-pack.md)  

### Building and extending the kit

9. [Frontend engineer guide](frontend-engineer.md) — ownership map, extension checklist  
10. [Architecture](architecture.md) — layers, flows, decisions  
11. Deep dives: [STACK](architecture/STACK.md) · [WIDGET-LAYER](architecture/WIDGET-LAYER.md) · [HEADLESS](architecture/HEADLESS.md) · [PEERS](architecture/PEERS.md)  
12. [User guide · Building widgets](user-guide/05-building-widgets.md) · [Extending core](user-guide/06-extending-core.md)  
13. [BUILD-SPEC.md](BUILD-SPEC.md) — normative names, values, tests  

### Reference & ops

- [Live gallery](gallery/index.html)  
- [OPEN-QUESTIONS.md](OPEN-QUESTIONS.md) — assumed defaults  
- [CHECKPOINT.md](CHECKPOINT.md) — session handoff  
- [Contributing](../CONTRIBUTING.md) · [Security](../SECURITY.md)  

Back to the [project README](../README.md).
