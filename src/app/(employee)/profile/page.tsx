'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';
import { Mail, User, Lock, Bell, Save } from 'lucide-react';

const RISK_BREAKDOWN = [
  { category: 'Phishing Susceptibility', value: 35 },
  { category: 'Incorrect Responses', value: 42 },
  { category: 'Reaction Time', value: 38 },
  { category: 'Training Completion', value: 28 },
  { category: 'Compliance Adherence', value: 45 },
  { category: 'Password Security', value: 25 },
];

export default function ProfilePage() {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: 'David',
    lastName: 'Wilson',
    email: 'david.wilson@company.com',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    weeklyReport: true,
    badgeAlerts: true,
    streakReminders: true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNotificationChange = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      // Simulate save
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast({
        title: 'Success',
        description: 'Profile updated successfully',
      });
      setIsEditing(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update profile',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (formData.newPassword !== formData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Passwords do not match',
        variant: 'destructive',
      });
      return;
    }

    setIsSaving(true);
    try {
      // Simulate password change
      await new Promise((resolve) => setTimeout(resolve, 1000));
      toast({
        title: 'Success',
        description: 'Password changed successfully',
      });
      setFormData((prev) => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }));
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to change password',
        variant: 'destructive',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const riskScore = 45;
  const userAvatar = '👤';

  return (
    <div className="space-y-6 p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white">Profile</h1>
        <p className="mt-1 text-slate-400">Manage your account settings and preferences</p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column - Main Profile */}
        <div className="lg:col-span-2 space-y-6">
          {/* Personal Information */}
          <Card className="border-slate-700 bg-slate-800">
            <div className="border-b border-slate-700 p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Personal Information</h3>
                {!isEditing && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                  >
                    Edit
                  </Button>
                )}
              </div>
            </div>
            <div className="space-y-4 p-6">
              {/* Avatar */}
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 text-3xl">
                  {userAvatar}
                </div>
                <div>
                  <p className="text-sm text-slate-400">Profile Picture</p>
                  <p className="font-medium text-white">
                    {formData.firstName} {formData.lastName}
                  </p>
                </div>
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">First Name</label>
                  <Input
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="border-slate-600 bg-slate-700 text-white disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Last Name</label>
                  <Input
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    disabled={!isEditing}
                    className="border-slate-600 bg-slate-700 text-white disabled:opacity-50"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                  <Input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled
                    className="border-slate-600 bg-slate-700 pl-10 text-slate-400 disabled:opacity-50"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">Email cannot be changed</p>
              </div>

              {/* Save Button */}
              {isEditing && (
                <div className="flex gap-2 border-t border-slate-700 pt-4">
                  <Button
                    onClick={handleSaveProfile}
                    disabled={isSaving}
                    variant="primary"
                    className="flex-1"
                  >
                    <Save className="mr-2 h-4 w-4" />
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    onClick={() => setIsEditing(false)}
                    variant="ghost"
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>
          </Card>

          {/* Change Password */}
          <Card className="border-slate-700 bg-slate-800">
            <div className="border-b border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white">Change Password</h3>
            </div>
            <div className="space-y-4 p-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Current Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-5 w-5 text-slate-500" />
                  <Input
                    name="currentPassword"
                    type="password"
                    placeholder="••••••••"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    className="border-slate-600 bg-slate-700 pl-10 text-white placeholder-slate-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  New Password
                </label>
                <Input
                  name="newPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.newPassword}
                  onChange={handleChange}
                  className="border-slate-600 bg-slate-700 text-white placeholder-slate-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Confirm Password
                </label>
                <Input
                  name="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="border-slate-600 bg-slate-700 text-white placeholder-slate-400"
                />
              </div>

              <Button
                onClick={handleChangePassword}
                disabled={isSaving || !formData.currentPassword || !formData.newPassword}
                variant="primary"
                className="w-full"
              >
                Update Password
              </Button>
            </div>
          </Card>

          {/* Notification Preferences */}
          <Card className="border-slate-700 bg-slate-800">
            <div className="border-b border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white">Notification Preferences</h3>
            </div>
            <div className="space-y-4 p-6">
              {Object.entries(notifications).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-white">
                      {key === 'emailNotifications' && 'Email Notifications'}
                      {key === 'weeklyReport' && 'Weekly Report'}
                      {key === 'badgeAlerts' && 'Badge Alerts'}
                      {key === 'streakReminders' && 'Streak Reminders'}
                    </p>
                    <p className="text-sm text-slate-400">
                      {key === 'emailNotifications' && 'Receive email updates about your progress'}
                      {key === 'weeklyReport' && 'Get a summary of your weekly training'}
                      {key === 'badgeAlerts' && 'Notifications when badges are earned'}
                      {key === 'streakReminders' && 'Daily reminders to maintain your streak'}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={() => handleNotificationChange(key as keyof typeof notifications)}
                    className="h-5 w-5 rounded border-slate-600 bg-slate-700 text-teal-600"
                  />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column - Risk & Stats */}
        <div className="space-y-6">
          {/* Risk Score Radar */}
          <Card className="border-slate-700 bg-slate-800">
            <div className="border-b border-slate-700 p-6">
              <h3 className="font-semibold text-white">Risk Breakdown</h3>
            </div>
            <div className="p-6">
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={RISK_BREAKDOWN}>
                  <PolarGrid stroke="#475569" />
                  <PolarAngleAxis dataKey="category" stroke="#94a3b8" tick={{ fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 50]} stroke="#94a3b8" />
                  <Radar
                    name="Risk Score"
                    dataKey="value"
                    stroke="#0d9488"
                    fill="#0d9488"
                    fillOpacity={0.3}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Stats Summary */}
          <Card className="border-slate-700 bg-slate-800">
            <div className="border-b border-slate-700 p-6">
              <h3 className="font-semibold text-white">Overall Risk Score</h3>
            </div>
            <div className="p-6">
              <div className="mb-4 text-center">
                <p className="text-5xl font-bold text-teal-400">{riskScore}</p>
                <Badge className="mt-2 border-yellow-600 bg-yellow-900 text-yellow-200">
                  Medium Risk
                </Badge>
              </div>
              <p className="text-sm text-slate-400">
                Your overall risk score is based on your training performance, response times, and
                security behavior patterns.
              </p>
            </div>
          </Card>

          {/* Quick Stats */}
          <Card className="border-slate-700 bg-slate-800">
            <div className="space-y-3 p-6">
              <div className="flex justify-between">
                <span className="text-slate-400">Total Modules</span>
                <span className="font-semibold text-white">28</span>
              </div>
              <div className="flex justify-between border-t border-slate-700 pt-3">
                <span className="text-slate-400">Modules Completed</span>
                <span className="font-semibold text-teal-400">24</span>
              </div>
              <div className="flex justify-between border-t border-slate-700 pt-3">
                <span className="text-slate-400">Total XP</span>
                <span className="font-semibold text-teal-400">6,920</span>
              </div>
              <div className="flex justify-between border-t border-slate-700 pt-3">
                <span className="text-slate-400">Current Level</span>
                <span className="font-semibold text-white">7</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
