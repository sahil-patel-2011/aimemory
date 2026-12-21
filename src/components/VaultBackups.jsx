import VaultZipExport from '@/components/VaultZipExport';

export default function VaultBackups(){
 return <section className="panel settings-group">
  <div><h2>Vault backups</h2><p className="sub mt-1">Keep a separate copy of your vault without turning on cloud sync.</p></div>
  <VaultZipExport/>
  <p className="sub">To restore, extract the ZIP into a new empty folder, then open that folder as a vault. Your current vault is not overwritten.</p>
  <details className="border-t pt-3">
   <summary className="cursor-pointer text-sm font-medium">Optional: keep a copy in Supabase</summary>
   <ol className="sub mt-2 list-decimal space-y-1 pl-5">
    <li>Download a vault ZIP and review what it contains. It can include sensitive notes and hidden files.</li>
    <li>In your own Supabase project, upload the ZIP to a private Storage bucket. Use a dated name to keep older copies.</li>
    <li>To restore, download the ZIP from Supabase and follow the local restore steps above.</li>
   </ol>
   <p className="sub mt-2">NexusCore never connects to Supabase or uploads in the background. A Supabase account is only needed if you choose this off-device backup.</p>
  </details>
 </section>;
}