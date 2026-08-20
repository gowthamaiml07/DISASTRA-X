import React, { useState } from 'react';
import {
  History,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ShieldAlert,
  Copy,
  Check,
  Radio,
  FileText
} from 'lucide-react';
import { BroadcastIncidentRecord, AlertSeverityLevel, DisasterCategory } from '../../types/alertEngine';
import { copyToClipboard } from '../../utils/clipboard';

interface AlertHistoryAuditViewProps {
  history: BroadcastIncidentRecord[];
}

export const AlertHistoryAuditView: React.FC<AlertHistoryAuditViewProps> = ({ history }) => {
  const [filterSeverity, setFilterSeverity] = useState<AlertSeverityLevel | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<DisasterCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredHistory = history.filter(item => {
    const matchesSeverity = filterSeverity === 'all' || item.severity === filterSeverity;
    const matchesCategory = filterCategory === 'all' || item.disasterCategory === filterCategory;
    const matchesSearch =
      item.alertId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.incidentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.zoneName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.operator.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesCategory && matchesSearch;
  });

  const handleCopy = (id: string, text: string) => {
    copyToClipboard(text).then(success => {
      if (success) {
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
      }
    });
  };

  const handleExportCSV = () => {
    const headers = ['Alert ID', 'Incident ID', 'Timestamp', 'Category', 'Severity', 'Stage', 'Zone', 'Recipients', 'Delivered', 'Failed', 'Status', 'Operator', 'Fingerprint'];
    const rows = filteredHistory.map(h => [
      h.alertId,
      h.incidentId,
      h.timestamp,
      h.disasterCategory,
      h.severity,
      h.stage,
      `"${h.zoneName}"`,
      h.totalRecipients,
      h.deliveredCount,
      h.failedCount,
      h.deliveryStatus,
      `"${h.operator}"`,
      h.fingerprintHash
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `disaster_alert_audit_log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 font-mono text-xs">
      {/* Header Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-black text-white tracking-wide">
                PERMANENT ALERT HISTORY & AUDIT LOG
              </h3>
              <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800 px-2 py-0.5 rounded-full font-bold">
                IMMUTABLE LEDGER
              </span>
            </div>
            <p className="text-slate-400 text-xs mt-0.5">
              Cryptographically Fingerprinted (SHA-256) National Disaster Records
            </p>
          </div>

          <button
            onClick={handleExportCSV}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold px-3.5 py-2 rounded-xl flex items-center space-x-1.5 transition cursor-pointer self-start sm:self-auto"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>EXPORT CSV AUDIT LOG</span>
          </button>
        </div>

        {/* Filters Toolbar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Alert ID, Incident, Zone, or Operator..."
              className="bg-slate-950 border border-slate-800 text-white rounded-xl pl-9 pr-3 py-2 w-full focus:outline-none focus:border-cyan-500 text-xs"
            />
          </div>

          <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto no-scrollbar">
            <span className="text-slate-400">Severity:</span>
            {['all', 'CRITICAL', 'HIGH', 'MODERATE', 'LOW'].map(sev => (
              <button
                key={sev}
                onClick={() => setFilterSeverity(sev as any)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition cursor-pointer uppercase ${
                  filterSeverity === sev
                    ? 'bg-red-950 text-red-300 border border-red-700'
                    : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Incident Records Table */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px] uppercase">
                <th className="py-3 px-4 w-8"></th>
                <th className="py-3 px-4">Alert / Incident ID</th>
                <th className="py-3 px-4">Disaster & Zone</th>
                <th className="py-3 px-4">Severity & Stage</th>
                <th className="py-3 px-4">Recipients / Delivery</th>
                <th className="py-3 px-4">Channels</th>
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No alert incident records found matching criteria.
                  </td>
                </tr>
              ) : (
                filteredHistory.map(inc => {
                  const isExpanded = expandedId === inc.alertId;
                  const isCritical = inc.severity === 'CRITICAL';
                  const isCopied = copiedId === inc.alertId;

                  return (
                    <React.Fragment key={inc.alertId}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : inc.alertId)}
                        className="hover:bg-slate-800/60 cursor-pointer transition"
                      >
                        <td className="py-3 px-4 text-slate-500">
                          {isExpanded ? <ChevronDown className="w-4 h-4 text-cyan-400" /> : <ChevronRight className="w-4 h-4" />}
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-bold text-white text-xs">{inc.alertId}</div>
                          <div className="text-[10px] text-slate-500">{inc.incidentId}</div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-bold text-white text-xs">{inc.zoneName}</div>
                          <div className="text-[10px] text-cyan-400 uppercase">{inc.disasterCategory}</div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-1.5">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded border uppercase ${
                              isCritical ? 'bg-red-950 text-red-300 border-red-700' : 'bg-orange-950 text-orange-300 border-orange-700'
                            }`}>
                              {inc.severity}
                            </span>
                            <span className="text-[10px] text-slate-400 uppercase font-bold">
                              {inc.stage}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-bold text-emerald-400">
                            {inc.deliveredCount} / {inc.totalRecipients}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {Math.round((inc.deliveredCount / inc.totalRecipients) * 100)}% Success
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="text-slate-300 capitalize text-[11px]">
                            {inc.channels.slice(0, 3).join(', ')}
                            {inc.channels.length > 3 && ` +${inc.channels.length - 3}`}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-slate-400">
                          {inc.timestamp}
                        </td>

                        <td className="py-3 px-4 text-center">
                          <span className="text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded-full uppercase">
                            {inc.deliveryStatus}
                          </span>
                        </td>
                      </tr>

                      {/* Expandable Details Drawer */}
                      {isExpanded && (
                        <tr className="bg-slate-950/90 border-t border-b border-slate-800">
                          <td colSpan={8} className="p-4 space-y-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {/* Left Metadata Box */}
                              <div className="space-y-2 bg-slate-900 p-3 rounded-xl border border-slate-800">
                                <div className="text-[11px] font-bold text-cyan-300 border-b border-slate-800 pb-1">
                                  INCIDENT AUDIT TRAIL METADATA
                                </div>
                                <div className="space-y-1 text-[11px]">
                                  <div className="flex justify-between">
                                    <span className="text-slate-500">Authorized Operator:</span>
                                    <span className="text-white font-bold">{inc.operator}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-slate-500">Cryptographic Hash:</span>
                                    <span className="text-cyan-400 font-mono text-[10px]">{inc.fingerprintHash}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-slate-500">Shelter Assigned:</span>
                                    <span className="text-amber-300 font-bold">{inc.shelterAssigned}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-slate-500">Target Hazard Radius:</span>
                                    <span className="text-slate-300">{inc.targetRadiusKm} KM</span>
                                  </div>
                                </div>
                              </div>

                              {/* Right Payload Box */}
                              <div className="space-y-2 bg-slate-900 p-3 rounded-xl border border-slate-800 relative">
                                <div className="flex items-center justify-between border-b border-slate-800 pb-1">
                                  <span className="text-[11px] font-bold text-red-300">DISPATCHED MESSAGE PAYLOAD</span>
                                  <button
                                    onClick={() => handleCopy(inc.alertId, inc.fullMessageText)}
                                    className="bg-slate-950 hover:bg-slate-800 text-slate-300 px-2 py-0.5 rounded text-[10px] border border-slate-700 flex items-center space-x-1 cursor-pointer"
                                  >
                                    {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-cyan-400" />}
                                    <span>Copy Text</span>
                                  </button>
                                </div>

                                <pre className="text-[10px] text-slate-300 whitespace-pre-wrap max-h-32 overflow-y-auto leading-relaxed">
                                  {inc.fullMessageText}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
