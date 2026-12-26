"""Optional PDF export using pycairo. No website build step required."""
from pathlib import Path
import cairo
pdf = cairo.PDFSurface(str(Path(__file__).resolve().parents[1]/'assets/Anish-Karki.pdf'),595,842)
pdf.set_metadata(cairo.PDF_METADATA_TITLE,'Anish Karki | Platform, Database and Infrastructure Engineer')
c = cairo.Context(pdf)
ink, jade, slate = (0.105,0.129,0.188),(0.15,0.38,0.34),(0.29,0.33,0.40)
def label(x,y,text,size=10,bold=False,color=ink,right=False,uri=None):
    c.select_font_face('Liberation Sans',0,int(bold))
    c.set_font_size(size)
    c.set_source_rgb(*color)
    width=c.text_extents(text)[4]
    if right: x-=width
    assert x+width<559,text
    if uri: c.tag_begin(cairo.TAG_LINK,"uri='"+uri+"'")
    c.move_to(x,y)
    c.show_text(text)
    if uri: c.tag_end(cairo.TAG_LINK)
def heading(y,text):
    label(40,y,text.upper(),10,True,jade)
    c.set_source_rgb(.79,.84,.82)
    c.rectangle(40,y+6,515,.7)
    c.fill()
def role(y,name,dates,lines):
    label(40,y,name,11,True)
    label(555,y,dates,10,False,slate,True)
    for i,line in enumerate(lines): label(40,y+17+14*i,line)
label(40,58,'Anish Karki',26,True)
label(40,80,'Platform, Database and Infrastructure Engineer',14,True,jade)
label(40,102,'Brisbane, Australia',10)
label(137,102,'anish.karki1.618@outlook.com',10,False,jade,uri='mailto:anish.karki1.618@outlook.com')
label(292,102,'+61 451 165 843',10,False,jade,uri='tel:+61451165843')
for x,name,link in [(390,'Portfolio','anishkarki.github.io'),(450,'GitHub','github.com/anishkarki'),(500,'LinkedIn','www.linkedin.com/in/anish-karki-dba/')]:
    label(x,102,name,10,True,jade,uri='https://'+link)
label(40,131,'I run Azure infrastructure for payment systems and build automation for database provisioning,',11)
label(40,146,'monitoring and recovery. My background spans database administration, consulting and platform engineering.',10.4)
heading(174,'Experience')
role(201,'Platform Engineer  /  NAB','Oct 2025 – Present',[
'Support the payment switch transformation through Azure infrastructure and managed database services.',
'Automate provisioning, configuration and patching with Terraform, Ansible, PowerShell and Azure CLI.',
'Investigate failures with Grafana and OpenSearch. Review designs for performance and recovery risks.'])
role(274,'Database Engineer  /  Kyndryl','Oct 2025 – Nov 2026',[
'Built one-click deployments of highly available PostgreSQL clusters across clouds and regions.',
'Managed replication, Patroni failover, monitoring, maintenance and database recovery.',
'Patched Azure VMs, performed security audits and documented rollback plans for production changes.'])
role(347,'Data Consultant  /  A&S Technology','Sep 2023 – Sep 2025',[
'Centralised business records in SQL Server and deployed connected applications on Azure.',
'Designed schemas around daily workflows and configured user access for small businesses.'])
role(406,'Database Administrator to Senior DBA  /  Cotiviti Technology','Jun 2018 – Jun 2023',[
'Administered MySQL, SQL Server and Vertica. Automated index maintenance and integrity checks.',
'Configured Always On availability groups and log shipping. Monitored blocking and replication health.',
'Tuned over 1,000 queries and stored procedures, improving analytics performance by 70%.'])
heading(482,'Selected work')
label(40,508,'Centralised backups',10,True,jade,uri='https://anishkarki.github.io/centralized-backup.html')
label(153,508,'Automated checks across 200+ databases, cutting verification time by 85%.')
label(40,527,'Migration validator',10,True,jade,uri='https://anishkarki.github.io/datamigrationvalidator.html')
label(153,527,'Reduced validation time from a day to 30 minutes across 50+ databases.')
heading(556,'Technical skills')
for i,(area,skills) in enumerate([
('Data systems','PostgreSQL, Patroni, SQL Server, MySQL, Vertica, IBM Db2, Cassandra, MongoDB'),
('Cloud and operations','Azure, Linux, Terraform, Bicep, Ansible, Grafana, OpenSearch'),
('Development','Python, Rust, Bash, PowerShell, SQL, MCP servers and agentic development loops')]):
    label(40,581+i*17,area,10,True)
    label(153,581+i*17,skills)
heading(644,'Education and development')
label(40,669,'Master of Information and Communication Technology  /  University of the Sunshine Coast, 2025')
label(40,686,'Bachelor of Science in Computer Science  /  Kathmandu University, 2018')
label(40,703,'Advanced PostgreSQL training with PostgreSQL core developers, 2025')
heading(733,'Certifications')
label(40,758,'Microsoft Azure Database Administrator Associate  ·  Azure Administrator Associate  ·  Terraform Associate')
label(40,775,'Azure Data Fundamentals  ·  Security, Compliance, and Identity Fundamentals  ·  Power Platform Fundamentals')
pdf.finish()
