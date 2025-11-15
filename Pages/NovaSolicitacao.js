import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { FileText, Clock, Calendar, User, Building2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function NovaSolicitacao() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const [formData, setFormData] = useState({
    obra: user?.obra_atual || "",
    funcionario: "",
    data: "",
    horario_inicio: "",
    horario_fim: "",
    justificativa: ""
  });

  const [errors, setErrors] = useState({});

  const calcularHoras = (inicio, fim) => {
    if (!inicio || !fim) return 0;
    const [h1, m1] = inicio.split(':').map(Number);
    const [h2, m2] = fim.split(':').map(Number);
    const totalMinutes = (h2 * 60 + m2) - (h1 * 60 + m1);
    return (totalMinutes / 60).toFixed(2);
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.obra) newErrors.obra = "Obra é obrigatória";
    if (!formData.funcionario) newErrors.funcionario = "Nome do funcionário é obrigatório";
    if (!formData.data) newErrors.data = "Data é obrigatória";
    if (!formData.horario_inicio) newErrors.horario_inicio = "Horário de início é obrigatório";
    if (!formData.horario_fim) newErrors.horario_fim = "Horário de fim é obrigatório";
    if (!formData.justificativa) newErrors.justificativa = "Justificativa é obrigatória";
    
    if (formData.horario_inicio && formData.horario_fim) {
      const totalHoras = parseFloat(calcularHoras(formData.horario_inicio, formData.horario_fim));
      if (totalHoras <= 0) {
        newErrors.horario_fim = "Horário de fim deve ser maior que o de início";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const createSolicitacaoMutation = useMutation({
    mutationFn: (data) => base44.entities.HoraExtra.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['horasExtras'] });
      navigate(createPageUrl("MinhasSolicitacoes"));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    const totalHoras = parseFloat(calcularHoras(formData.horario_inicio, formData.horario_fim));
    
    createSolicitacaoMutation.mutate({
      ...formData,
      total_horas: totalHoras,
      status: "pendente",
      encarregado: user.full_name,
      encarregado_email: user.email
    });
  };

  const totalHoras = calcularHoras(formData.horario_inicio, formData.horario_fim);

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
            <FileText className="w-8 h-8 text-blue-600" />
            Nova Solicitação de Hora Extra
          </h1>
          <p className="text-slate-600 mt-2">
            Preencha os dados abaixo para solicitar horas extras para um funcionário
          </p>
        </div>

        <Alert className="mb-6 border-blue-200 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <strong>Importante:</strong> As solicitações devem ser enviadas até às 13:00h do dia. 
            Para horas extras em finais de semana e feriados, a solicitação deve ser feita com antecedência.
          </AlertDescription>
        </Alert>

        <Card className="shadow-lg">
          <CardHeader className="border-b border-slate-200 bg-slate-50">
            <CardTitle>Dados da Solicitação</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="obra" className="flex items-center gap-2 font-semibold">
                    <Building2 className="w-4 h-4" />
                    Obra
                  </Label>
                  <Input
                    id="obra"
                    value={formData.obra}
                    onChange={(e) => setFormData({...formData, obra: e.target.value})}
                    placeholder="Nome da obra"
                    className={errors.obra ? "border-red-500" : ""}
                  />
                  {errors.obra && <p className="text-sm text-red-600">{errors.obra}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="funcionario" className="flex items-center gap-2 font-semibold">
                    <User className="w-4 h-4" />
                    Funcionário
                  </Label>
                  <Input
                    id="funcionario"
                    value={formData.funcionario}
                    onChange={(e) => setFormData({...formData, funcionario: e.target.value})}
                    placeholder="Nome completo do funcionário"
                    className={errors.funcionario ? "border-red-500" : ""}
                  />
                  {errors.funcionario && <p className="text-sm text-red-600">{errors.funcionario}</p>}
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="data" className="flex items-center gap-2 font-semibold">
                    <Calendar className="w-4 h-4" />
                    Data
                  </Label>
                  <Input
                    id="data"
                    type="date"
                    value={formData.data}
                    onChange={(e) => setFormData({...formData, data: e.target.value})}
                    className={errors.data ? "border-red-500" : ""}
                  />
                  {errors.data && <p className="text-sm text-red-600">{errors.data}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="horario_inicio" className="flex items-center gap-2 font-semibold">
                    <Clock className="w-4 h-4" />
                    Início
                  </Label>
                  <Input
                    id="horario_inicio"
                    type="time"
                    value={formData.horario_inicio}
                    onChange={(e) => setFormData({...formData, horario_inicio: e.target.value})}
                    className={errors.horario_inicio ? "border-red-500" : ""}
                  />
                  {errors.horario_inicio && <p className="text-sm text-red-600">{errors.horario_inicio}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="horario_fim" className="flex items-center gap-2 font-semibold">
                    <Clock className="w-4 h-4" />
                    Fim
                  </Label>
                  <Input
                    id="horario_fim"
                    type="time"
                    value={formData.horario_fim}
                    onChange={(e) => setFormData({...formData, horario_fim: e.target.value})}
                    className={errors.horario_fim ? "border-red-500" : ""}
                  />
                  {errors.horario_fim && <p className="text-sm text-red-600">{errors.horario_fim}</p>}
                </div>
              </div>

              {totalHoras > 0 && (
                <Alert className="bg-green-50 border-green-200">
                  <Clock className="h-4 w-4 text-green-600" />
                  <AlertDescription className="text-green-800">
                    <strong>Total de horas extras:</strong> {totalHoras} horas
                  </AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="justificativa" className="flex items-center gap-2 font-semibold">
                  <FileText className="w-4 h-4" />
                  Justificativa
                </Label>
                <Textarea
                  id="justificativa"
                  value={formData.justificativa}
                  onChange={(e) => setFormData({...formData, justificativa: e.target.value})}
                  placeholder="Descreva a necessidade da hora extra (ex: necessidade de conclusão de etapa urgente, atraso em cronograma, etc.)"
                  rows={5}
                  className={errors.justificativa ? "border-red-500" : ""}
                />
                {errors.justificativa && <p className="text-sm text-red-600">{errors.justificativa}</p>}
              </div>

              <div className="flex gap-3 justify-end pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate(createPageUrl("Dashboard"))}
                  disabled={createSolicitacaoMutation.isPending}
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700"
                  disabled={createSolicitacaoMutation.isPending}
                >
                  {createSolicitacaoMutation.isPending ? "Enviando..." : "Enviar Solicitação"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}