"use client";

import { useState, useEffect, useActionState } from "react";
import { getProfile } from "@/lib/actions/profile";
import { upsertProfile } from "@/lib/actions/profile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function SettingsPage() {
  const [profile, setProfile] = useState<{
    weightKg: string;
    heightCm: string;
    age: number;
    frequencyTarget: number;
  } | null>(null);

  const [, action, pending] = useActionState(upsertProfile, null);

  useEffect(() => {
    getProfile().then((p) => {
      if (p)
        setProfile({
          weightKg: p.weightKg,
          heightCm: p.heightCm,
          age: p.age,
          frequencyTarget: p.frequencyTarget,
        });
    });
  }, []);

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    window.location.href = "/login";
  }

  if (!profile) return null;

  return (
    <div className="p-4 space-y-5">
      <div className="pt-4">
        <h1 className="text-2xl font-semibold">Settings</h1>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={action} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="weightKg">Weight (kg)</Label>
                <Input
                  id="weightKg"
                  name="weightKg"
                  type="number"
                  step="0.1"
                  defaultValue={profile.weightKg}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="heightCm">Height (cm)</Label>
                <Input
                  id="heightCm"
                  name="heightCm"
                  type="number"
                  step="0.1"
                  defaultValue={profile.heightCm}
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="age">Age</Label>
              <Input
                id="age"
                name="age"
                type="number"
                defaultValue={profile.age}
                required
              />
            </div>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving..." : "Save profile"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-4">
          <Separator className="mb-4" />
          <Button variant="outline" className="w-full" onClick={handleLogout}>
            Log out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
