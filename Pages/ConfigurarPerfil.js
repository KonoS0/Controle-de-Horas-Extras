import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User, Building2, Phone } from "lucide-react";

export default function ConfigurarPerfil() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const [formData, setFormData] = useState({
    cargo: user?.cargo || "",
    obra_atual: user?.obra_atual || "",
    telefone: user?.telefone || ""
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      navigate(createPageUrl("Dashboard"));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-50 to-blue-50">
      <Card className="w-full max-w-2xl shadow-xl">
        <CardHeader className="space-y-2 text-center pb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-3xl font-bold">Configure seu Perfil</CardTitle>
          <CardDescription className="text-base">
            Complete as informações abaixo para acessar o sistema
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="cargo" className="text-base font-semibold flex items-center gap-2">
                <User className="w-4 h-4" />
                Cargo / Função
              </Label>
              <Select
                value={formData.cargo}
                onValueChange={(value) => setFormData({...formData, cargo: value})}
                required
              >
                <SelectTrigger id="cargo" className="h-12">
                  <SelectValue placeholder="Selecione seu cargo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="encarregado">Encarregado</SelectItem>
                  <SelectItem value="gestor">Gestor</SelectItem>
                  <SelectItem value="tecnico">Técnico</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-slate-500">
                {formData.cargo === "encarregado" && "Responsável por solicitar horas extras"}
                {formData.cargo === "gestor" && "Responsável por aprovar/reprovar solicitações"}
                {formData.cargo === "tecnico" && "Visualiza suas horas extras trabalhadas"}
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="obra_atual" className="text-base font-semibold flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Obra Atual
              </Label>
              <Input
                id="obra_atual"
                value={formData.obra_atual}
                onChange={(e) => setFormData({...formData, obra_atual: e.target.value})}
                placeholder="Ex: Construção Shopping Center"
                className="h-12"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone" className="text-base font-semibold flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Telefone
              </Label>
              <Input
                id="telefone"
                value={formData.telefone}
                onChange={(e) => setFormData({...formData, telefone: e.target.value})}
                placeholder="(00) 00000-0000"
                className="h-12"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-base font-semibold"
              disabled={updateProfileMutation.isPending}
            >
              {updateProfileMutation.isPending ? "Salvando..." : "Salvar e Continuar"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}