<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@memento/ui/card";
import { Input } from "@memento/ui/input";
import { Label } from "@memento/ui/label";
import { Switch } from "@memento/ui/switch";

const nightly = ref(true);
const keep = ref("30");
</script>

<template>
  <Card class="max-w-md">
    <CardHeader>
      <CardTitle>Backups</CardTitle>
      <CardDescription>How Fjord Logistikk AS's servers are backed up.</CardDescription>
    </CardHeader>
    <CardContent class="flex flex-col gap-4">
      <div class="flex items-center justify-between gap-3">
        <Label for="card-nightly">Back up every night at 02:00</Label>
        <Switch
          id="card-nightly"
          v-model="nightly"
        />
      </div>
      <div class="flex flex-col gap-1.5">
        <Label for="card-keep">Days to keep</Label>
        <Input
          id="card-keep"
          v-model="keep"
          class="w-24"
          inputmode="numeric"
        />
      </div>
    </CardContent>
    <CardFooter class="justify-end">
      <Button variant="outline">
        Cancel
      </Button>
      <Button>Save</Button>
    </CardFooter>
  </Card>
</template>
