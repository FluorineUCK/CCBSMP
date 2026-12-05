$ErrorActionPreference='Stop'
$port=12333
$listener=Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue
if($listener){
 $owner=Get-CimInstance Win32_Process -Filter "ProcessId=$($listener[0].OwningProcess)"
 if($owner.Name -ne 'ssh.exe' -or $owner.CommandLine -notlike '*127.0.0.1:12333:127.0.0.1:23333*'){throw 'Local port 12333 is used by another process'}
}else{
 $log='D:\CCBSMP\outputs\mcsmanager-install\tunnel.stderr.log'
 $p=Start-Process -FilePath 'ssh.exe' -ArgumentList '-N','-T','-o','BatchMode=yes','-o','ExitOnForwardFailure=yes','-o','ServerAliveInterval=30','-o','ServerAliveCountMax=3','-p','22','-L','127.0.0.1:12333:127.0.0.1:23333','Administrator@server.example.invalid' -WindowStyle Hidden -RedirectStandardError $log -PassThru
 Start-Sleep 3
 if($p.HasExited){throw "SSH tunnel failed; inspect $log"}
}
$r=Invoke-WebRequest 'http://127.0.0.1:12333/' -UseBasicParsing -TimeoutSec 15
if($r.StatusCode -ne 200){throw 'Panel HTTP check failed'}
'Panel: http://127.0.0.1:12333/'
'First visit: create the administrator account in the browser. No public port was opened.'
