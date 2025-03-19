
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { BellRing, Shield, LockKeyhole, UserCircle2, Bell } from "lucide-react";
import { toast } from "sonner";
import { motion } from "framer-motion";

const Settings = () => {
  const handleSaveProfile = () => {
    toast.success("Profile information updated successfully!");
  };
  
  const handleSaveNotifications = () => {
    toast.success("Notification preferences updated successfully!");
  };
  
  const handleSaveSecurity = () => {
    toast.success("Security settings updated successfully!");
  };
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div className="flex flex-col">
          <motion.h1 
            className="text-3xl font-bold mb-2"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            Settings
          </motion.h1>
          <motion.p 
            className="text-muted-foreground mb-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            Manage your account preferences and security settings
          </motion.p>
        </div>
        
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <Tabs defaultValue="profile" className="w-full">
            <TabsList className="mb-8">
              <TabsTrigger value="profile" className="flex items-center">
                <UserCircle2 className="mr-2 h-4 w-4" /> Profile
              </TabsTrigger>
              <TabsTrigger value="notifications" className="flex items-center">
                <Bell className="mr-2 h-4 w-4" /> Notifications
              </TabsTrigger>
              <TabsTrigger value="security" className="flex items-center">
                <Shield className="mr-2 h-4 w-4" /> Security
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="profile">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Profile Information</CardTitle>
                  <CardDescription>Update your personal information and preferences</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-8">
                    <Avatar className="h-24 w-24">
                      <AvatarImage src="" alt="User Avatar" />
                      <AvatarFallback className="text-xl">SO</AvatarFallback>
                    </Avatar>
                    <div className="space-y-1">
                      <p className="text-sm font-medium">Profile Photo</p>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="outline" size="sm">Upload New</Button>
                        <Button variant="ghost" size="sm">Remove</Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input id="name" defaultValue="Sorbarikor" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input id="email" defaultValue="sorbarikor@amirahco.com" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="company">Company</Label>
                      <Input id="company" defaultValue="AmirahCo" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="role">Role</Label>
                      <Input id="role" defaultValue="Security Administrator" />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <select
                        id="timezone"
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        defaultValue="UTC-5"
                      >
                        <option value="UTC-8">Pacific Time (UTC-8)</option>
                        <option value="UTC-7">Mountain Time (UTC-7)</option>
                        <option value="UTC-6">Central Time (UTC-6)</option>
                        <option value="UTC-5">Eastern Time (UTC-5)</option>
                        <option value="UTC+0">Greenwich Mean Time (UTC+0)</option>
                        <option value="UTC+1">Central European Time (UTC+1)</option>
                        <option value="UTC+8">China Standard Time (UTC+8)</option>
                        <option value="UTC+9">Japan Standard Time (UTC+9)</option>
                      </select>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button onClick={handleSaveProfile}>Save Changes</Button>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="notifications">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Notification Preferences</CardTitle>
                  <CardDescription>Configure how and when you receive notifications</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Security Alerts</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Critical Threats</p>
                          <p className="text-sm text-muted-foreground">Alerts for high-severity security threats</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="critical" className="sr-only">Critical Threats</Label>
                          <Switch id="critical" defaultChecked />
                        </div>
                      </div>
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Suspicious Activities</p>
                          <p className="text-sm text-muted-foreground">Alerts for suspicious login attempts</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="suspicious" className="sr-only">Suspicious Activities</Label>
                          <Switch id="suspicious" defaultChecked />
                        </div>
                      </div>
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">System Updates</p>
                          <p className="text-sm text-muted-foreground">Notifications about system patches and updates</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="updates" className="sr-only">System Updates</Label>
                          <Switch id="updates" defaultChecked />
                        </div>
                      </div>
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Vulnerability Alerts</p>
                          <p className="text-sm text-muted-foreground">Notifications about new detected vulnerabilities</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="vulnerabilities" className="sr-only">Vulnerability Alerts</Label>
                          <Switch id="vulnerabilities" defaultChecked />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Notification Channels</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Email Notifications</p>
                          <p className="text-sm text-muted-foreground">Receive notifications via email</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="email-notif" className="sr-only">Email Notifications</Label>
                          <Switch id="email-notif" defaultChecked />
                        </div>
                      </div>
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">SMS Notifications</p>
                          <p className="text-sm text-muted-foreground">Receive notifications via text message</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="sms-notif" className="sr-only">SMS Notifications</Label>
                          <Switch id="sms-notif" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Push Notifications</p>
                          <p className="text-sm text-muted-foreground">Receive in-app push notifications</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="push-notif" className="sr-only">Push Notifications</Label>
                          <Switch id="push-notif" defaultChecked />
                        </div>
                      </div>
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Weekly Digest</p>
                          <p className="text-sm text-muted-foreground">Receive a weekly summary of all alerts</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="digest" className="sr-only">Weekly Digest</Label>
                          <Switch id="digest" defaultChecked />
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button onClick={handleSaveNotifications}>Save Preferences</Button>
                </CardFooter>
              </Card>
            </TabsContent>
            
            <TabsContent value="security">
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle>Security Settings</CardTitle>
                  <CardDescription>Manage your account security and authentication methods</CardDescription>
                </CardHeader>
                <CardContent className="space-y-8">
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Password</h3>
                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="current-password">Current Password</Label>
                        <Input id="current-password" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="new-password">New Password</Label>
                        <Input id="new-password" type="password" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm New Password</Label>
                        <Input id="confirm-password" type="password" />
                      </div>
                      <div>
                        <Button variant="outline">Change Password</Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Two-Factor Authentication</h3>
                    <div className="grid grid-cols-1 gap-6">
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Enable Two-Factor Authentication</p>
                          <p className="text-sm text-muted-foreground">Add an extra layer of security to your account</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Label htmlFor="2fa" className="sr-only">Two-Factor Authentication</Label>
                          <Switch id="2fa" defaultChecked />
                        </div>
                      </div>
                      <div>
                        <Button variant="outline">Configure 2FA</Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <h3 className="text-lg font-medium">Session Management</h3>
                    <div className="grid grid-cols-1 gap-6">
                      <div className="flex items-center justify-between space-x-4">
                        <div className="flex-1 space-y-1">
                          <p className="font-medium">Session Timeout</p>
                          <p className="text-sm text-muted-foreground">Automatically log out after a period of inactivity</p>
                        </div>
                        <select
                          className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                          defaultValue="30"
                        >
                          <option value="15">15 minutes</option>
                          <option value="30">30 minutes</option>
                          <option value="60">1 hour</option>
                          <option value="120">2 hours</option>
                        </select>
                      </div>
                      <div>
                        <Button variant="outline" className="w-full">Sign Out All Other Sessions</Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  <Button onClick={handleSaveSecurity}>Save Settings</Button>
                </CardFooter>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;
