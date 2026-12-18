<script setup lang="ts">
import { Button } from "@memento/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@memento/ui/card";
import { Property, PropertyList } from "@memento/ui/property-list";
</script>

<template>
  <Card class="max-w-sm">
    <CardHeader>
      <CardTitle>Ingrid Berg</CardTitle>
      <CardDescription>Contact at Fjord Logistikk AS</CardDescription>
      <CardAction>
        <Button
          size="sm"
          variant="outline"
        >
          Edit
        </Button>
      </CardAction>
    </CardHeader>
    <CardContent>
      <PropertyList>
        <Property label="Phone">
          +47 912 34 567
        </Property>
        <Property label="Laptops">
          3
        </Property>
      </PropertyList>
    </CardContent>
  </Card>
</template>
