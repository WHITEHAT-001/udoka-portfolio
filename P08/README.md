# P08 – Operation: Catch the Intruder
## Network Intrusion Detection & SOC Investigation Lab

### Project Overview

Operation: Catch the Intruder is a hands-on Security Operations Centre (SOC) investigation project focused on detecting, analysing and documenting suspicious network activity in an isolated virtual environment.

The project simulates network reconnaissance against an intentionally vulnerable machine. Suricata was deployed as a Network Intrusion Detection System (NIDS) to identify suspicious ICMP and TCP SYN activity. Wireshark was used for packet-level investigation, while Python was used to analyse Suricata alert records.

The investigation follows a practical security monitoring workflow:

**Generate Traffic → Detect → Triage → Analyse → Investigate → Document → Recommend**

### Objectives

- Deploy and configure Suricata as a network IDS.
- Develop and validate custom detection rules.
- Detect ICMP and TCP SYN traffic.
- Identify suspicious port-scanning behaviour.
- Investigate alerts using Suricata logs.
- Analyse network packets using Wireshark.
- Examine alert distribution and source-to-destination activity.
- Produce a structured SOC incident report.

### Lab Architecture

| Component | Role | IP address |
|---|---|---|
| Kali Linux | Analyst workstation and traffic generator | 192.168.56.103 |
| Metasploitable 2 | Intentionally vulnerable target | 192.168.56.101 |
| Suricata | Network intrusion detection | Monitoring eth1 |
| Wireshark | Packet capture and investigation | Monitoring eth1 |
| VirtualBox Host-Only Network | Isolated lab network | 192.168.56.0/24 |

Kali Linux also had a NAT adapter for internet connectivity. The host-only adapter was used for the isolated security exercise.

### Tools and Technologies

- Kali Linux
- Suricata 8.0.8
- Nmap 7.95
- Wireshark 4.4.7
- Python 3
- Oracle VirtualBox
- Metasploitable 2

### Custom Detection Rules

Four custom Suricata rules were developed and validated.

| SID | Detection purpose |
|---|---|
| 1000001 | Detect ICMP echo requests from Kali to Metasploitable 2 |
| 1000002 | Detect TCP SYN connection attempts from the specified Kali address to the target |
| 1000003 | Detect TCP SYN attempts from any source to the protected HOME_NET |
| 1000004 | Detect high-volume TCP SYN activity using a threshold of 20 matches within 10 seconds, tracked by source |

The threshold rule uses Suricata's `detection_filter` keyword. It identifies bursts of SYN activity and may also alert on legitimate high-volume traffic.

### Investigation Methodology

**1. Lab Preparation**

Configured the VirtualBox host-only network and verified communication between Kali Linux and Metasploitable 2.

**2. Suricata Configuration**

Installed Suricata, configured the monitoring interface and tested the configuration.

**3. Custom Rule Development**

Created four local detection rules covering ICMP activity, TCP SYN connection attempts, source-independent SYN detection and high-volume SYN activity.

**4. Controlled Traffic Generation**

Generated ICMP traffic and performed TCP SYN scans against the intentionally vulnerable target using Nmap.

**5. Alert Investigation**

Reviewed Suricata `fast.log` and `eve.json` to examine timestamps, source addresses, destination addresses, destination ports and detection rule identifiers.

**6. Packet Analysis**

Captured traffic using Wireshark and inspected TCP SYN packets and responses to investigate connection attempts and scanning behaviour.

**7. Alert Analysis**

Used Python's built-in JSON library to extract, count and analyse Suricata alert records.

### Key Results

The investigation produced the following results:

- Suricata successfully loaded and validated the custom detection rules.
- ICMP echo requests from Kali to the target were detected.
- TCP SYN scanning activity was detected.
- The broader HOME_NET detection rule matched TCP SYN traffic.
- The high-volume SYN detection rule generated alerts during the controlled scan.
- Wireshark independently captured TCP SYN traffic from the analyst workstation to the target.
- Analysis identified 80 unique destination ports among the SID 1000004 alert records.
- A total of 1,538 alert records were analysed across SIDs 1000002, 1000003 and 1000004.

#### Alert Distribution

| Detection rule | Alert records |
|---|---:|
| SID 1000002 | 1,258 |
| SID 1000003 | 200 |
| SID 1000004 | 80 |
| **Total** | **1,538** |

These figures represent alert records, not unique network packets. A single packet can match multiple rules and generate multiple alert records.

The 80 unique destination ports were calculated specifically from records associated with SID 1000004. They should not be interpreted as the complete list of ports scanned.

### Evidence and Investigation Artefacts

The `evidence/` directory contains ten screenshots documenting the investigation:

1. `P08-E01-Suricata-Configuration-Test.png`
2. `P08-E02-Suricata-First-Detection-Alert.png`
3. `P08-E03-Suricata-Port-Scan-Detection.png`
4. `P08-E04-Wireshark-SYN-Scan-Analysis.png`
5. `P08-E05-Suricata-Unknown-Source-Rule-Validation.png`
6. `P08-E06-Suricata-Unknown-Source-Detection.png`
7. `P08-E07-Suricata-Threshold-Rule-Validation.png`
8. `P08-E08-Suricata-High-Volume-Detection.png`
9. `P08-E09-Suricata-Unique-Port-Analysis.png`
10. `P08-E10-Suricata-Final-Alert-Evidence.png`

The `captures/` directory contains the packet capture:

- `P08-Nmap-SYN-Scan-Capture.pcapng`

### Skills Demonstrated

- Network intrusion detection and monitoring
- Suricata configuration and custom rule development
- Nmap network reconnaissance
- Wireshark packet analysis
- TCP/IP traffic investigation
- Log analysis and Python JSON processing
- Alert correlation and investigation
- Security documentation and incident reporting

### Limitations

- The exercise was conducted in an isolated virtual lab using controlled traffic generation.
- The source-independent detection rule was validated using traffic generated by Kali Linux. A separate attacker machine with a different source IP was not used.
- An attempt to download the Emerging Threats Open ruleset encountered an external SSL connection failure. The investigation therefore relied on custom local rules and rules available from the installed package.
- Alert records may include multiple detections of the same packet.
- Detection of reconnaissance activity does not establish successful exploitation or system compromise.

### Conclusion

Operation: Catch the Intruder demonstrates a practical approach to network threat detection and SOC investigation.

By combining Suricata custom detection rules, controlled network traffic, Wireshark packet analysis and Python-based log investigation, the project demonstrates how suspicious reconnaissance activity can be detected, examined and documented.

The exercise provides a practical foundation for further development in network security monitoring, intrusion detection, incident response and security engineering.

**Environment:** Isolated VirtualBox Lab  
**Project:** P08 – Operation: Catch the Intruder  
**Investigation Date:** 11 November 2026
