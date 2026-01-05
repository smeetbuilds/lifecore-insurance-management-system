import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  MoreHorizontal,
  Eye,
  Download,
  Upload,
  Folder,
  File,
  Image,
  FileSpreadsheet,
  Clock,
  CheckCircle,
  Plus
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'image' | 'spreadsheet' | 'document';
  category: string;
  policyNumber: string;
  uploadedBy: string;
  uploadedDate: string;
  size: string;
  status: 'verified' | 'pending' | 'rejected';
}

const mockDocuments: Document[] = [
  {
    id: '1',
    name: 'Policy Application Form',
    type: 'pdf',
    category: 'Application',
    policyNumber: 'TL-2024-0001',
    uploadedBy: 'John Smith',
    uploadedDate: '2024-07-15',
    size: '2.4 MB',
    status: 'verified'
  },
  {
    id: '2',
    name: 'Medical Examination Report',
    type: 'pdf',
    category: 'Medical',
    policyNumber: 'TL-2024-0001',
    uploadedBy: 'Dr. Wilson',
    uploadedDate: '2024-07-14',
    size: '1.8 MB',
    status: 'pending'
  },
  {
    id: '3',
    name: 'ID Proof - Passport',
    type: 'image',
    category: 'Identity',
    policyNumber: 'WL-2024-0045',
    uploadedBy: 'Maria Garcia',
    uploadedDate: '2024-07-13',
    size: '856 KB',
    status: 'verified'
  },
  {
    id: '4',
    name: 'Income Statement',
    type: 'spreadsheet',
    category: 'Financial',
    policyNumber: 'UL-2023-0234',
    uploadedBy: 'Robert Wilson',
    uploadedDate: '2024-07-12',
    size: '1.2 MB',
    status: 'rejected'
  }
];

export const Documents: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'pdf':
        return <FileText className="w-4 h-4 text-destructive" />;
      case 'image':
        return <Image className="w-4 h-4 text-primary" />;
      case 'spreadsheet':
        return <FileSpreadsheet className="w-4 h-4 text-success" />;
      default:
        return <File className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      verified: 'bg-success/10 text-success border-success/20',
      pending: 'bg-warning/10 text-warning border-warning/20',
      rejected: 'bg-destructive/10 text-destructive border-destructive/20'
    };
    return variants[status as keyof typeof variants] || variants.pending;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-4 h-4 text-success" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-warning" />;
      default:
        return <Clock className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const filteredDocuments = mockDocuments.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.policyNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || doc.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-h1 font-bold text-foreground">Document Management</h1>
          <p className="text-muted-foreground mt-1 text-sm sm:text-base">
            Manage policy documents, verification, and digital records
          </p>
        </div>
        <Button size="sm" className="sm:size-default bg-primary hover:bg-primary-hover text-primary-foreground w-full sm:w-auto">
          <Upload className="w-4 h-4 mr-2" />
          Upload Document
        </Button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Total Docs</p>
                <p className="text-lg sm:text-2xl font-bold">12,456</p>
              </div>
              <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-primary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Verified</p>
                <p className="text-lg sm:text-2xl font-bold text-success">11,234</p>
              </div>
              <CheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-success hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Pending</p>
                <p className="text-lg sm:text-2xl font-bold text-warning">189</p>
              </div>
              <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-warning hidden sm:block" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">Storage</p>
                <p className="text-lg sm:text-2xl font-bold">45.6 GB</p>
              </div>
              <Folder className="w-6 h-6 sm:w-8 sm:h-8 text-secondary hidden sm:block" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Documents Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Document Repository</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Search and manage all policy-related documents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-3 sm:gap-4 mb-4 sm:mb-6">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search documents..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    <SelectItem value="Application">Application</SelectItem>
                    <SelectItem value="Medical">Medical</SelectItem>
                    <SelectItem value="Identity">Identity</SelectItem>
                    <SelectItem value="Financial">Financial</SelectItem>
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="sm:size-default">
                  <Filter className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">More Filters</span>
                </Button>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="block lg:hidden space-y-3">
              {filteredDocuments.map((doc) => (
                <Card key={doc.id} className="p-3 sm:p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {getTypeIcon(doc.type)}
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{doc.name}</p>
                        <p className="text-xs text-muted-foreground">{doc.policyNumber}</p>
                      </div>
                    </div>
                    <Badge className={`${getStatusBadge(doc.status)} text-xs ml-2 flex-shrink-0`}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(doc.status)}
                        <span className="capitalize">{doc.status}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-muted-foreground">Category:</span>
                      <p className="font-medium">{doc.category}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Size:</span>
                      <p className="font-medium">{doc.size}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Uploaded:</span>
                      <p className="font-medium">{new Date(doc.uploadedDate).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">By:</span>
                      <p className="font-medium truncate">{doc.uploadedBy}</p>
                    </div>
                  </div>
                  <div className="flex justify-end mt-3">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" size="sm">
                          <MoreHorizontal className="w-4 h-4 mr-1" />
                          Actions
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                        <DropdownMenuItem><Download className="mr-2 h-4 w-4" />Download</DropdownMenuItem>
                        <DropdownMenuItem><CheckCircle className="mr-2 h-4 w-4" />Verify</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </Card>
              ))}
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Policy #</TableHead>
                    <TableHead className="hidden xl:table-cell">Uploaded</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-[50px]"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          {getTypeIcon(doc.type)}
                          <span className="font-medium">{doc.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{doc.category}</Badge>
                      </TableCell>
                      <TableCell>{doc.policyNumber}</TableCell>
                      <TableCell className="hidden xl:table-cell">
                        <div>
                          <p className="text-sm">{new Date(doc.uploadedDate).toLocaleDateString()}</p>
                          <p className="text-xs text-muted-foreground">{doc.uploadedBy}</p>
                        </div>
                      </TableCell>
                      <TableCell>{doc.size}</TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(doc.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(doc.status)}
                            <span className="capitalize">{doc.status}</span>
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreHorizontal className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                            <DropdownMenuItem>
                              <Eye className="mr-2 h-4 w-4" />
                              View Document
                            </DropdownMenuItem>
                            <DropdownMenuItem>
                              <Download className="mr-2 h-4 w-4" />
                              Download
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Verify
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Document Categories */}
        <Card>
          <CardHeader className="pb-3 sm:pb-6">
            <CardTitle className="text-base sm:text-lg">Categories</CardTitle>
            <CardDescription className="text-xs sm:text-sm">
              Document organization by type
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 sm:space-y-4">
            <div className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Folder className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
                <span className="font-medium text-xs sm:text-sm">Applications</span>
              </div>
              <Badge variant="secondary" className="text-xs">3,456</Badge>
            </div>
            <div className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Folder className="w-4 h-4 sm:w-5 sm:h-5 text-destructive" />
                <span className="font-medium text-xs sm:text-sm">Medical Records</span>
              </div>
              <Badge variant="secondary" className="text-xs">2,890</Badge>
            </div>
            <div className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Folder className="w-4 h-4 sm:w-5 sm:h-5 text-success" />
                <span className="font-medium text-xs sm:text-sm">Identity Proofs</span>
              </div>
              <Badge variant="secondary" className="text-xs">4,123</Badge>
            </div>
            <div className="flex items-center justify-between p-2 sm:p-3 bg-muted/50 rounded-lg">
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Folder className="w-4 h-4 sm:w-5 sm:h-5 text-warning" />
                <span className="font-medium text-xs sm:text-sm">Financial Docs</span>
              </div>
              <Badge variant="secondary" className="text-xs">1,987</Badge>
            </div>

            <div className="pt-3 sm:pt-4 border-t">
              <h4 className="font-medium mb-2 sm:mb-3 text-sm sm:text-base">Quick Actions</h4>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Plus className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Create Folder
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Upload className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Bulk Upload
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-xs sm:text-sm">
                  <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
                  Export All
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
