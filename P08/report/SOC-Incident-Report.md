# SOC Incident Investigation Report
## P08 – Operation: Catch the Intruder

**Investigation date:** 11 November 2026  
**Environment:** Isolated VirtualBox host-only network  
**Detection platform:** Suricata IDS  
**Packet analysis:** Wireshark  
**Traffic generator:** Nmap  

---

## 1. Executive Summary

A controlled network reconnaissance exercise was conducted against an intentionally vulnerable Metasploitable 2 machine in an isolated virtual environment.

Suricata was configured with four custom detection rules to identify ICMP traffic, TCP SYN connection attempts, general TCP SYN activity and high-volume SYN activity.

During the investigation, Suricata generated **1,538 matching alert records** across three TCP detection rules. Wireshark independently captured SYN packets originating from the Kali Linux workstation and directed towards the target.

Further analysis of the SID 1000004 threshold-rule records identified **80 unique destination ports**.

The observed activity was consistent with TCP SYN port-scanning reconnaissance.

**Investigation conclusion:** Suspicious reconnaissance activity was successfully detected and analysed. No successful exploitation or system compromise was demonstrated during this exercise.

## 2. Scope and Environment

The investigation was restricted to an authorised, isolated virtual lab.

| Asset | Role | IP address |
|---|---|---|
| Kali Linux | Analyst workstation and traffic generator | 192.168.56.103 |
| Metasploitable 2 | Intentionally vulnerable target | 192.168.56.101 |
| Suricata | Intrusion detection system | Monitoring eth1 |
| Wireshark | Network packet investigation | Monitoring eth1 |

**Network:** `192.168.56.0/24`

The VirtualBox host-only network provided communication between the virtual machines through an isolated lab interface.

## 3. Investigation Objectives

1. Identify suspicious network activity.
2. Detect TCP SYN connection attempts.
3. Determine the source and destination of the activity.
4. Identify destination ports observed during the scan.
5. Correlate Suricata alerts with packet captures.
6. Analyse the alert timeline and detection-rule distribution.
7. Document findings and recommend defensive controls.

## 4. Detection Configuration

Four custom Suricata rules were implemented and validated.

| SID | Detection purpose |
|---|---|
| 1000001 | Detect ICMP echo requests from Kali to Metasploitable 2 |
| 1000002 | Detect TCP SYN attempts from the specified Kali address to the target |
| 1000003 | Detect TCP SYN attempts from any source to the protected HOME_NET |
| 1000004 | Detect high-volume TCP SYN activity using a threshold of 20 matches within 10 seconds, tracked by source |

Suricata's configuration was tested successfully before the detection engine was started.

The custom rules were stored in `local.rules` and used during the investigation.

## 5. Investigation Activities

### 5.1 ICMP Detection

ICMP echo requests were generated from Kali Linux to Metasploitable 2.

Suricata successfully generated alerts under SID 1000001, confirming that the custom ICMP detection rule was functioning.

### 5.2 TCP SYN Reconnaissance

A controlled SYN scan was conducted using:

```bash
sudo nmap -sS -p 1-1000 192.168.56.101
```

A further scan covered ports 1–100.

The scan of ports 1–1000 identified ten open ports:

| Port | Service |
|---|---|
| 22 | SSH |
| 25 | SMTP |
| 53 | DNS |
| 80 | HTTP |
| 111 | RPCBind |
| 139 | NetBIOS |
| 445 | SMB |
| 512 | Remote execution |
| 513 | Remote login |
| 514 | Remote shell |

The scan of ports 1–100 identified four open ports: 22, 25, 53 and 80.

Suricata recorded TCP SYN detection alerts under SID 1000002.

### 5.3 Wireshark Packet Investigation

Wireshark captured traffic on Kali's host-only network interface.

The display filter used was:

```text
ip.addr == 192.168.56.101 && tcp.flags.syn == 1 && tcp.flags.ack == 0
```

The captured packets showed SYN requests originating from `192.168.56.103` and targeting `192.168.56.101` across different destination ports.

A separately observed RST,ACK response was consistent with a connection attempt to a closed port. This was not a SYN-ACK response.

The packet capture was saved as:

`P08-Nmap-SYN-Scan-Capture.pcapng`

### 5.4 General Source Detection

SID 1000003 was introduced to detect TCP SYN attempts from any source address directed towards HOME_NET.

The rule successfully generated alerts during the controlled scan.

This validated the broader source-matching configuration. However, the test used the Kali workstation as the traffic source; a separate machine with a different source IP was not used.

### 5.5 High-Volume Detection

SID 1000004 used the following threshold configuration:

```text
detection_filter: track by_src, count 20, seconds 10;
```

The rule was designed to identify high-volume TCP SYN activity from an individual source within the configured time window.

Suricata generated alerts after the configured activity threshold was reached during the controlled scan.

The detected activity originated from the Kali source address.

## 6. Alert Analysis

Python 3 and its built-in JSON library were used to process:

`/var/log/suricata/eve.json`

The investigation identified the following alert totals:

| Rule SID | Detection | Alert records |
|---|---|---:|
| 1000002 | Specific Kali-to-target TCP SYN attempts | 1,258 |
| 1000003 | General TCP SYN attempts to HOME_NET | 200 |
| 1000004 | High-volume TCP SYN activity | 80 |
| **Total** | | **1,538** |

These figures represent alert records, not unique network packets. A single SYN packet can match multiple detection rules and generate more than one alert record.

### 6.1 Alert Distribution by Recorded Minute

| Recorded time | SID 1000002 | SID 1000003 | SID 1000004 | Total |
|---|---:|---:|---:|---:|
| 07:23 | 1,058 | 0 | 0 | 1,058 |
| 07:58 | 100 | 100 | 0 | 200 |
| 08:09 | 100 | 100 | 80 | 280 |
| **Total** | **1,258** | **200** | **80** | **1,538** |

The largest concentration of matching alert records occurred at 07:23.

The records span from 07:23:07 to 08:09:35, with an elapsed interval of approximately 46 minutes and 28 seconds.

This represents the time between the earliest and latest matching records in the log. It does not establish continuous scanning throughout that period.

The timestamps retain the `-05:00` offset recorded in the log.

### 6.2 Unique Destination-Port Analysis

The SID 1000004 alert records were examined separately to identify the destination ports associated with high-volume SYN activity.

**Analysis results:**

- Unique destination ports: 80
- Observed destination-port range: 2–100
- First threshold-rule alert: 08:09:35.166168
- Last threshold-rule alert: 08:09:35.239864
- Recorded interval: approximately 74 milliseconds

This analysis demonstrates a concentrated burst of SYN activity across multiple destination ports.

The 80 unique ports were calculated specifically from SID 1000004 alert records. They should not be interpreted as the complete number of ports probed by Nmap.

## 7. Endpoint Attribution

The investigation identified one source-to-destination pair across the 1,538 matching TCP alert records.

**Source system:** Kali Linux  
**Source IP:** `192.168.56.103`

**Destination system:** Metasploitable 2  
**Destination IP:** `192.168.56.101`

**Total matching TCP alert records:** 1,538

The recorded traffic direction, packet evidence and controlled Nmap exercise support attribution of the observed activity to the Kali workstation within this lab.

## 8. Key Findings

| Finding | Evidence | Assessment |
|---|---|---|
| ICMP traffic detected | SID 1000001 alerts | Confirmed |
| TCP SYN reconnaissance detected | SID 1000002 alerts | Confirmed |
| General HOME_NET SYN matching | SID 1000003 alerts | Confirmed |
| High-volume SYN activity detected | SID 1000004 alerts | Confirmed |
| Multiple destination ports observed | EVE JSON analysis | Confirmed |
| Packet-level SYN evidence | Wireshark capture | Confirmed |
| Successful exploitation | No evidence collected | Not established |
| Target compromise | No evidence collected | Not established |

## 9. Recommendations

### 9.1 Network Security Controls

- Restrict access to unnecessary network services.
- Apply firewall rules based on business requirements.
- Limit management services to trusted administrative networks.
- Segment sensitive systems from less-trusted network zones.
- Monitor unusual connection attempts and repeated port probing.

### 9.2 Detection Engineering

- Tune custom Suricata rules to reduce unnecessary duplicate alerts.
- Investigate repeated SYN activity across multiple destination ports.
- Introduce source-based alert correlation.
- Establish appropriate thresholds for the protected environment.
- Test detection rules against both malicious and legitimate high-volume traffic to identify potential false positives.

### 9.3 Vulnerability Management

- Identify unnecessary exposed services.
- Patch outdated operating systems and applications.
- Review service configurations regularly.
- Perform authorised vulnerability assessments.
- Maintain an evidence-backed remediation register.

### 9.4 Incident Response

- Preserve relevant packet captures and event logs.
- Establish the source, destination and time of suspicious activity.
- Determine whether activity resulted in successful connections.
- Escalate suspected exploitation for further investigation.
- Document containment and remediation actions.

## 10. Evidence and Investigation Artefacts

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

The `captures/` directory contains:

- `P08-Nmap-SYN-Scan-Capture.pcapng`

## 11. Limitations

- This was a controlled lab exercise, not an investigation of a real external attacker.
- The source-independent detection rule was validated using the Kali source address. A different source host was not used.
- The high-volume rule detects a configured activity threshold and does not independently establish malicious intent.
- Alert totals can contain duplicate detections of the same packet.
- The packaged Emerging Threats Open ruleset download attempt failed because of an external SSL retrieval error. The investigation used validated local custom rules and rules available from the installed package.
- No successful exploitation or system compromise was established.

## 12. Final Assessment

The P08 exercise successfully demonstrated network intrusion detection and SOC investigation using Suricata, Nmap, Wireshark and Python.

The investigation detected controlled TCP SYN reconnaissance, correlated IDS alerts with packet-level evidence, attributed the observed traffic to the Kali workstation and quantified the resulting alert activity.

The results demonstrate practical skills in network monitoring, detection engineering, traffic analysis, log investigation and security reporting.

**Final disposition:** Controlled reconnaissance detected; no confirmed compromise.

---

**Project:** P08 – Operation: Catch the Intruder  
**Analyst environment:** Kali Linux  
**Target environment:** Metasploitable 2  
**Investigation date:** 11 November 2026
