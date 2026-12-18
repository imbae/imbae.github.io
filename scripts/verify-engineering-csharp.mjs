import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import lessons from '../src/_data/engineering.js';

// Compile all isolated examples with their published expected output.
// No NuGet packages; use the installed SDK runtime and C# 12 syntax.
const sdk=spawnSync('dotnet',['--version'],{encoding:'utf8'});
if(sdk.status!==0) throw new Error('Install .NET SDK 8 or later to verify examples.');
const major=Number(sdk.stdout.trim().split('.')[0]);
if(major<8) throw new Error('SDK 8+ required');
const directory=mkdtempSync(join(tmpdir(),'engineering-csharp-'));
const quote=value=>`"${value.replaceAll('\\','\\\\').replaceAll('"','\\"').replaceAll('\r','').replaceAll('\n','\\n')}"`;
try{
  writeFileSync(join(directory,'Examples.csproj'),`<Project Sdk="Microsoft.NET.Sdk"><PropertyGroup><OutputType>Exe</OutputType><TargetFramework>net${major}.0</TargetFramework><LangVersion>12</LangVersion><ImplicitUsings>enable</ImplicitUsings><Nullable>enable</Nullable><EnableNETAnalyzers>false</EnableNETAnalyzers><NoWarn>CS1998</NoWarn></PropertyGroup></Project>`);
  let main='using System.Globalization;\nCultureInfo.CurrentCulture=CultureInfo.InvariantCulture;\nvar output=Console.Out;\n';
  lessons.forEach((lesson,index)=>{
    let code=lesson.code;
    const imports=[];
    code=code.replace(/^using [A-Za-z0-9_.]+;\n/gm,line=>{imports.push(line);return '';});
    const boundary=code.search(/^(?:class |record |interface |\[AttributeUsage)/m);
    const statements=boundary<0?code:code.slice(0,boundary);
    const declarations=boundary<0?'':code.slice(boundary);
    writeFileSync(join(directory,`Example${index}.cs`),`${imports.join('')}namespace Example${index} { public static class Runner { public static async Task Run() {\n${statements}\n} }\n${declarations}\n}`);
    main+=`using (var capture${index}=new StringWriter()) { Console.SetOut(capture${index}); await Example${index}.Runner.Run(); Console.SetOut(output); if(capture${index}.ToString().Replace("\\r", "").TrimEnd()!=${quote(lesson.expected)}) throw new Exception(${quote(lesson.slug+': unexpected output')}); Console.WriteLine(${quote('PASS '+lesson.slug)}); }\n`;
  });
  writeFileSync(join(directory,'Program.cs'),main);
  const run=spawnSync('dotnet',['run','--project',join(directory,'Examples.csproj'),'--verbosity','quiet'],{encoding:'utf8',timeout:120000,env:{...process.env,DOTNET_CLI_TELEMETRY_OPTOUT:'1',DOTNET_NOLOGO:'1'}});
  process.stdout.write(run.stdout||'');process.stderr.write(run.stderr||'');
  if(run.error) throw run.error;
  process.exitCode=run.status??1;
}finally{
  // mkdtempSync provides the exact owned directory; no shell-composed deletion.
  rmSync(directory,{recursive:true,force:true});
}
