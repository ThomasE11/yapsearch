'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Upload, FileSpreadsheet, CheckCircle, AlertCircle, Download } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ParsedCandidate {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  whatsappNumber: string;
  profession: string;
  specialization?: string;
  yearsOfExperience?: number;
  nationality?: string;
  status: string;
  dohStatus: string;
}

export default function ImportCandidatesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [parsedData, setParsedData] = useState<ParsedCandidate[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importResult, setImportResult] = useState<{
    created: number;
    errors: string[];
  } | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      parseFile(selectedFile);
    }
  };

  const parseFile = async (file: File) => {
    setIsProcessing(true);
    try {
      const reader = new FileReader();

      reader.onload = (e) => {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet) as any[];

        const candidates: ParsedCandidate[] = json.map((row) => ({
          firstName: row['First Name'] || row['firstName'] || '',
          lastName: row['Last Name'] || row['lastName'] || '',
          email: row['Email'] || row['email'] || '',
          phone: row['Phone'] || row['phone'] || '',
          whatsappNumber: row['WhatsApp'] || row['whatsappNumber'] || row['Phone'] || row['phone'] || '',
          profession: row['Profession'] || row['profession'] || '',
          specialization: row['Specialization'] || row['specialization'] || '',
          yearsOfExperience: row['Years of Experience'] || row['yearsOfExperience'] || 0,
          nationality: row['Nationality'] || row['nationality'] || '',
          status: row['Status'] || row['status'] || 'new',
          dohStatus: row['DOH Status'] || row['dohStatus'] || 'not_started',
        }));

        setParsedData(candidates);
      };

      reader.readAsBinaryString(file);
    } catch (error) {
      console.error('Error parsing file:', error);
      alert('Error parsing file. Please ensure it\'s a valid Excel or CSV file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleImport = async () => {
    if (parsedData.length === 0) return;

    setIsProcessing(true);
    try {
      const candidatesData = parsedData.map((candidate) => ({
        ...candidate,
        documents: [],
        notes: [],
        whatsappMessages: [],
        automationEnabled: false,
      }));

      const response = await fetch('/api/candidates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          candidate: candidatesData,
          userId: user?.uid,
          bulkImport: true,
        }),
      });

      const result = await response.json();
      setImportResult(result);

      if (result.errors.length === 0) {
        setTimeout(() => {
          router.push('/candidates');
        }, 2000);
      }
    } catch (error) {
      console.error('Error importing candidates:', error);
      alert('Failed to import candidates');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      {
        'First Name': 'John',
        'Last Name': 'Doe',
        'Email': 'john.doe@example.com',
        'Phone': '+971501234567',
        'WhatsApp': '+971501234567',
        'Profession': 'Nurse',
        'Specialization': 'ICU',
        'Years of Experience': 5,
        'Nationality': 'Philippines',
        'Status': 'new',
        'DOH Status': 'not_started',
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(template);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Candidates');
    XLSX.writeFile(workbook, 'candidate_import_template.xlsx');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => router.push('/candidates')}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                  <FileSpreadsheet className="w-8 h-8" />
                  Import Candidates from Spreadsheet
                </h1>
                <p className="text-gray-600 mt-1">Upload an Excel or CSV file to bulk import candidates</p>
              </div>
            </div>
            <button
              onClick={downloadTemplate}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              <Download className="w-5 h-5" />
              Download Template
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">Instructions</h3>
          <ol className="list-decimal list-inside space-y-2 text-blue-800">
            <li>Download the template file above to see the required column format</li>
            <li>Fill in your candidate data in the spreadsheet</li>
            <li>Ensure all required fields are filled: First Name, Last Name, Email, Phone, Profession</li>
            <li>Upload your completed spreadsheet below</li>
            <li>Review the parsed data before importing</li>
          </ol>
          <div className="mt-4 p-3 bg-white rounded border border-blue-200">
            <p className="text-sm font-semibold text-blue-900 mb-2">Required Columns:</p>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• First Name, Last Name, Email, Phone, WhatsApp, Profession</li>
              <li>• Optional: Specialization, Years of Experience, Nationality, Status, DOH Status</li>
            </ul>
          </div>
        </div>

        {/* Upload Section */}
        {!importResult && (
          <div className="bg-white rounded-lg shadow p-8">
            <div className="text-center">
              <label
                htmlFor="file-upload"
                className="cursor-pointer inline-flex flex-col items-center justify-center w-full border-2 border-gray-300 border-dashed rounded-lg p-12 hover:bg-gray-50 transition-colors"
              >
                <Upload className="w-16 h-16 text-gray-400 mb-4" />
                <p className="text-lg font-medium text-gray-900 mb-2">
                  {file ? file.name : 'Click to upload or drag and drop'}
                </p>
                <p className="text-sm text-gray-500">Excel (.xlsx, .xls) or CSV files</p>
                <input
                  id="file-upload"
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        )}

        {/* Preview Data */}
        {parsedData.length > 0 && !importResult && (
          <div className="bg-white rounded-lg shadow mt-8">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Preview ({parsedData.length} candidates)</h3>
              <p className="text-sm text-gray-600 mt-1">Review the data before importing</p>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profession</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {parsedData.slice(0, 10).map((candidate, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {candidate.firstName} {candidate.lastName}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {candidate.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {candidate.phone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {candidate.profession}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded">
                          {candidate.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {parsedData.length > 10 && (
                <div className="px-6 py-4 bg-gray-50 text-sm text-gray-600">
                  Showing first 10 of {parsedData.length} candidates
                </div>
              )}
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <button
                onClick={() => {
                  setFile(null);
                  setParsedData([]);
                }}
                className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleImport}
                disabled={isProcessing}
                className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Importing...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Import {parsedData.length} Candidates
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Import Result */}
        {importResult && (
          <div className="bg-white rounded-lg shadow p-8">
            <div className="text-center">
              {importResult.errors.length === 0 ? (
                <>
                  <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Import Successful!</h3>
                  <p className="text-gray-600 mb-6">
                    {importResult.created} candidates have been imported successfully.
                  </p>
                  <button
                    onClick={() => router.push('/candidates')}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    View Candidates
                  </button>
                </>
              ) : (
                <>
                  <AlertCircle className="w-16 h-16 text-yellow-600 mx-auto mb-4" />
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Import Completed with Errors</h3>
                  <p className="text-gray-600 mb-6">
                    {importResult.created} candidates imported successfully. {importResult.errors.length} errors occurred.
                  </p>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-left max-h-60 overflow-y-auto">
                    <p className="font-semibold text-red-900 mb-2">Errors:</p>
                    <ul className="list-disc list-inside text-sm text-red-800 space-y-1">
                      {importResult.errors.map((error, idx) => (
                        <li key={idx}>{error}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex gap-3 justify-center">
                    <button
                      onClick={() => {
                        setImportResult(null);
                        setFile(null);
                        setParsedData([]);
                      }}
                      className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
                    >
                      Import Another File
                    </button>
                    <button
                      onClick={() => router.push('/candidates')}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                      View Candidates
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
