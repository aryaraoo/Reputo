import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UploadIcon, FileIcon, CheckIcon, AlertTriangleIcon, BarChart3Icon } from 'lucide-react';
import { DataProcessor } from '@/lib/dataProcessing';
import { OrderData, CSVValidationResult } from '@/types/business';

interface DataUploaderProps {
  onDataProcessed: (data: OrderData[]) => void;
  isProcessing: boolean;
  onViewAnalytics?: () => void;
}

export const DataUploader = ({ onDataProcessed, isProcessing, onViewAnalytics }: DataUploaderProps) => {
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'validating' | 'success' | 'error'>('idle');
  const [validationResult, setValidationResult] = useState<CSVValidationResult | null>(null);
  const [progress, setProgress] = useState(0);

  const processFile = useCallback(async (file: File) => {
    setUploadStatus('uploading');
    setProgress(10);

    try {
      // Simulate upload progress
      setProgress(30);
      
      // Validate CSV
      setUploadStatus('validating');
      setProgress(50);
      
      const validation = await DataProcessor.validateCSV(file);
      setValidationResult(validation);
      setProgress(70);

      if (!validation.isValid) {
        setUploadStatus('error');
        return;
      }

      // Parse CSV
      setProgress(90);
      const orders = await DataProcessor.parseCSV(file);
      setProgress(100);
      
      setUploadStatus('success');
      onDataProcessed(orders);
      
      // Reset after success
      setTimeout(() => {
        setUploadStatus('idle');
        setProgress(0);
        setValidationResult(null);
      }, 2000);

    } catch (error) {
      console.error('File processing error:', error);
      setUploadStatus('error');
      setValidationResult({
        isValid: false,
        errors: ['Failed to process file. Please check the format and try again.'],
        warnings: [],
        processedRows: 0,
        totalRows: 0
      });
    }
  }, [onDataProcessed]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (files) => {
      if (files.length > 0) {
        processFile(files[0]);
      }
    },
    accept: {
      'text/csv': ['.csv'],
      'application/vnd.ms-excel': ['.xls'],
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx']
    },
    multiple: false,
    disabled: isProcessing || uploadStatus !== 'idle'
  });

  const getStatusIcon = () => {
    switch (uploadStatus) {
      case 'success':
        return <CheckIcon className="w-8 h-8 text-success" />;
      case 'error':
        return <AlertTriangleIcon className="w-8 h-8 text-destructive" />;
      default:
        return <UploadIcon className="w-8 h-8 text-primary" />;
    }
  };

  const getStatusColor = () => {
    switch (uploadStatus) {
      case 'success':
        return 'border-success/50 bg-success/5';
      case 'error':
        return 'border-destructive/50 bg-destructive/5';
      case 'uploading':
      case 'validating':
        return 'border-primary/50 bg-primary/5';
      default:
        return isDragActive ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50';
    }
  };

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Card 
          {...getRootProps()} 
          className={`p-8 cursor-pointer transition-all duration-300 ${getStatusColor()}`}
        >
          <input {...getInputProps()} />
          
          <div className="flex flex-col items-center justify-center space-y-4 text-center">
            <motion.div
              animate={{ 
                scale: isDragActive ? 1.1 : 1,
                rotate: uploadStatus === 'uploading' ? 360 : 0 
              }}
              transition={{ 
                scale: { type: "spring", stiffness: 300 },
                rotate: { duration: 2, repeat: uploadStatus === 'uploading' ? Infinity : 0, ease: "linear" }
              }}
            >
              {getStatusIcon()}
            </motion.div>
            
            <div className="space-y-2">
              <h3 className="text-lg font-semibold">
                {uploadStatus === 'idle' && (isDragActive ? 'Drop your CSV file here' : 'Upload your sales data')}
                {uploadStatus === 'uploading' && 'Uploading file...'}
                {uploadStatus === 'validating' && 'Validating data...'}
                {uploadStatus === 'success' && 'Upload successful!'}
                {uploadStatus === 'error' && 'Upload failed'}
              </h3>
              
              <p className="text-sm text-muted-foreground">
                {uploadStatus === 'idle' && 'Drag & drop your CSV file or click to browse'}
                {uploadStatus === 'uploading' && 'Processing your file...'}
                {uploadStatus === 'validating' && 'Checking data format and structure...'}
                {uploadStatus === 'success' && 'Your data has been processed successfully'}
                {uploadStatus === 'error' && 'Please check the errors below and try again'}
              </p>
            </div>

            {uploadStatus === 'idle' && (
              <Button variant="outline" size="sm">
                <FileIcon className="w-4 h-4 mr-2" />
                Choose File
              </Button>
            )}

            {uploadStatus === 'success' && onViewAnalytics && (
              <Button onClick={onViewAnalytics} className="mt-4">
                <BarChart3Icon className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
            )}
          </div>
        </Card>
      </motion.div>

      <AnimatePresence>
        {(uploadStatus === 'uploading' || uploadStatus === 'validating') && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="p-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Processing...</span>
                  <span>{progress}%</span>
                </div>
                <Progress value={progress} className="h-2" />
              </div>
            </Card>
          </motion.div>
        )}

        {validationResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div className="space-y-3">
              {validationResult.errors.length > 0 && (
                <Alert variant="destructive">
                  <AlertTriangleIcon className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-1">
                      <p className="font-medium">Validation Errors:</p>
                      <ul className="list-disc list-inside text-sm">
                        {validationResult.errors.map((error, index) => (
                          <li key={`error-${index}-${error.slice(0, 20)}`}>{error}</li>
                        ))}
                      </ul>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {validationResult.warnings.length > 0 && (
                <Alert>
                  <AlertTriangleIcon className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-1">
                      <p className="font-medium">Warnings:</p>
                      <ul className="list-disc list-inside text-sm">
                        {validationResult.warnings.slice(0, 5).map((warning, index) => (
                          <li key={`warning-${index}-${warning.slice(0, 20)}`}>{warning}</li>
                        ))}
                        {validationResult.warnings.length > 5 && (
                          <li key="more-warnings">... and {validationResult.warnings.length - 5} more warnings</li>
                        )}
                      </ul>
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {validationResult.isValid && (
                <Alert>
                  <CheckIcon className="h-4 w-4" />
                  <AlertDescription>
                    Successfully processed {validationResult.processedRows} of {validationResult.totalRows} rows
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center">
        <p className="text-xs text-muted-foreground">
          Supported formats: CSV, XLS, XLSX • Required columns: date, product, amount
        </p>
      </div>
    </div>
  );
};