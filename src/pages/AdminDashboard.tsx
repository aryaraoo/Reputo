import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { supabase } from '@/integrations/supabase/client';
import { Users, TrendingUp, Building2, DollarSign, Activity, LogOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ProfileData {
  id: string;
  user_id: string;
  display_name: string;
  role: string;
  created_at: string;
  company_name?: string;
  subscription_plan?: string;
  usage_count?: number;
  monthly_limit?: number;
}

interface BusinessMetric {
  id: string;
  user_id: string;
  month: number;
  year: number;
  revenue: number;
  orders_count: number;
  avg_order_value: number;
  growth_percentage: number;
  performance_score: number;
}

const AdminDashboard = () => {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profiles, setProfiles] = useState<ProfileData[]>([]);
  const [businessMetrics, setBusinessMetrics] = useState<BusinessMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (profile?.role !== 'admin') {
      toast({
        title: "Access Denied",
        description: "You don't have admin privileges.",
        variant: "destructive",
      });
      navigate('/');
      return;
    }

    fetchAdminData();
  }, [user, profile, navigate, toast]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      
      // Fetch all profiles
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // For now, we'll use order_data to calculate metrics since business_metrics table may not exist
      const { data: orderData, error: orderError } = await supabase
        .from('order_data')
        .select('*')
        .order('created_at', { ascending: false });

      if (orderError) console.warn('Could not fetch order data:', orderError);

      setProfiles(profilesData || []);
      
      // Calculate basic metrics from order data
      const calculatedMetrics: BusinessMetric[] = [];
      if (orderData) {
        const userMetrics = new Map();
        orderData.forEach(order => {
          if (!userMetrics.has(order.user_id)) {
            userMetrics.set(order.user_id, {
              id: crypto.randomUUID(),
              user_id: order.user_id,
              month: new Date(order.date).getMonth() + 1,
              year: new Date(order.date).getFullYear(),
              revenue: 0,
              orders_count: 0,
              avg_order_value: 0,
              growth_percentage: 0,
              performance_score: 75
            });
          }
          const metric = userMetrics.get(order.user_id);
          metric.revenue += order.revenue || 0;
          metric.orders_count += 1;
        });
        
        userMetrics.forEach(metric => {
          metric.avg_order_value = metric.orders_count > 0 ? metric.revenue / metric.orders_count : 0;
          calculatedMetrics.push(metric);
        });
      }
      
      setBusinessMetrics(calculatedMetrics);
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to fetch admin data: " + error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getOverviewStats = () => {
    const totalUsers = profiles.length;
    const activeUsers = profiles.filter(p => p.subscription_plan !== 'free').length;
    const totalRevenue = businessMetrics.reduce((sum, metric) => sum + (metric.revenue || 0), 0);
    const avgGrowth = businessMetrics.length > 0 
      ? businessMetrics.reduce((sum, metric) => sum + (metric.growth_percentage || 0), 0) / businessMetrics.length
      : 0;

    return { totalUsers, activeUsers, totalRevenue, avgGrowth };
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p>Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  const stats = getOverviewStats();

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-muted-foreground">Manage your HomeCraft Analytics platform</p>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="bg-primary/10">
              {profile?.display_name} - Admin
            </Badge>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="premium-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalUsers}</div>
              <p className="text-xs text-muted-foreground">
                {stats.activeUsers} active subscriptions
              </p>
            </CardContent>
          </Card>

          <Card className="premium-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                Across all businesses
              </p>
            </CardContent>
          </Card>

          <Card className="premium-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Growth</CardTitle>
              <TrendingUp className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.avgGrowth.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                Average user growth
              </p>
            </CardContent>
          </Card>

          <Card className="premium-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Businesses</CardTitle>
              <Building2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {profiles.filter(p => p.company_name).length}
              </div>
              <p className="text-xs text-muted-foreground">
                With company profiles
              </p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="analytics">Business Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card className="premium-card">
              <CardHeader>
                <CardTitle>Platform Overview</CardTitle>
                <CardDescription>
                  Key insights about your HomeCraft Analytics platform
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <h4 className="font-semibold">User Distribution</h4>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span>Free Users:</span>
                          <span>{profiles.filter(p => p.subscription_plan === 'free').length}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Premium Users:</span>
                          <span>{profiles.filter(p => p.subscription_plan === 'premium').length}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Admin Users:</span>
                          <span>{profiles.filter(p => p.role === 'admin').length}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h4 className="font-semibold">Recent Activity</h4>
                      <p className="text-sm text-muted-foreground">
                        {profiles.filter(p => {
                          const created = new Date(p.created_at);
                          const weekAgo = new Date();
                          weekAgo.setDate(weekAgo.getDate() - 7);
                          return created > weekAgo;
                        }).length} new users this week
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="space-y-6">
            <Card className="premium-card">
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>
                  Manage all user accounts and their details
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Company</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Usage</TableHead>
                      <TableHead>Joined</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {profiles.map((profile) => (
                      <TableRow key={profile.id}>
                        <TableCell className="font-medium">
                          {profile.display_name || 'Unknown'}
                        </TableCell>
                        <TableCell>
                          <Badge variant={profile.role === 'admin' ? 'default' : 'secondary'}>
                            {profile.role || 'user'}
                          </Badge>
                        </TableCell>
                        <TableCell>{profile.company_name || '-'}</TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {profile.subscription_plan || 'free'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {profile.usage_count || 0}/{profile.monthly_limit || 100}
                        </TableCell>
                        <TableCell>
                          {new Date(profile.created_at).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <Card className="premium-card">
              <CardHeader>
                <CardTitle>Business Analytics</CardTitle>
                <CardDescription>
                  Overview of all business performance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Period</TableHead>
                      <TableHead>Revenue</TableHead>
                      <TableHead>Orders</TableHead>
                      <TableHead>AOV</TableHead>
                      <TableHead>Growth</TableHead>
                      <TableHead>Score</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {businessMetrics.map((metric) => {
                      const userProfile = profiles.find(p => p.user_id === metric.user_id);
                      return (
                        <TableRow key={metric.id}>
                          <TableCell className="font-medium">
                            {userProfile?.display_name || 'Unknown'}
                          </TableCell>
                          <TableCell>
                            {metric.month}/{metric.year}
                          </TableCell>
                          <TableCell>${metric.revenue?.toLocaleString() || 0}</TableCell>
                          <TableCell>{metric.orders_count || 0}</TableCell>
                          <TableCell>${metric.avg_order_value?.toFixed(2) || 0}</TableCell>
                          <TableCell>
                            <Badge variant={metric.growth_percentage >= 0 ? 'default' : 'destructive'}>
                              {metric.growth_percentage?.toFixed(1) || 0}%
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {metric.performance_score || 0}/100
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminDashboard;