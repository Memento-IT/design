<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@memento/ui/tabs";
</script>

<template>
  <Tabs
    class="max-w-lg"
    default-value="overview"
  >
    <TabsList aria-label="srv-file-02">
      <TabsTrigger value="overview">
        Overview
      </TabsTrigger>
      <TabsTrigger value="backups">
        Backups
      </TabsTrigger>
      <TabsTrigger value="access">
        Access
      </TabsTrigger>
    </TabsList>
    <TabsContent
      class="pt-2 text-sm"
      value="overview"
    >
      File server for Fjord Logistikk AS. Windows Server 2022, 2 TB, in the Oslo rack.
    </TabsContent>
    <TabsContent
      class="pt-2 text-sm"
      value="backups"
    >
      Copied every night at 02:00. Last run: tonight, 418 GB, done.
    </TabsContent>
    <TabsContent
      class="pt-2 text-sm"
      value="access"
    >
      14 users, through the group «Fjord – Files».
    </TabsContent>
  </Tabs>
</template>
