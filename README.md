# Network Topology Visualizer — CCNA Study Tool

An interactive drag-and-drop network topology builder in the browser. Design and visualize network diagrams with routers, switches, PCs, servers, and firewalls.

## Features

- Add 5 device types: Router, Switch, PC, Server, Firewall
- Drag and drop devices to position them
- Connect devices with labeled links (e.g. Gi0/0, Fa0/1, WAN)
- Assign IP addresses to each device
- Delete individual devices (and their links)
- Pre-built demo: corporate network with firewall, routers, switches, PCs
- Device list sidebar with click-to-select

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- SVG for drawing the topology

## How to Run

Open `index.html` in any modern browser — no dependencies needed.

## CCNA Topics Covered

- Network topology design (hierarchical: core, distribution, access)
- Device types and their roles (router vs switch vs firewall)
- Interface naming conventions (Gi0/0, Fa0/1, WAN)
- IP addressing and network segmentation
- Logical network diagrams

## Demo Topology

```
Internet
   |
[Firewall-1]  203.0.113.1
   |  WAN
[Router-1]    10.0.0.1
   |  Gi0/0
[Router-2]    10.0.0.2
  / \
 Gi0/1  Gi0/2
[SW-1]  [SW-2]    192.168.1.254 / 192.168.2.254
  |  |    |  |
PC-1 PC-2  PC-3 Server-1
```

## What I Learned

- SVG graphics programming
- Drag and drop with mouse events
- Dynamic DOM manipulation
- Network diagram design principles
