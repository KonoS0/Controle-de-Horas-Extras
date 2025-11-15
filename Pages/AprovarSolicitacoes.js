import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle, XCircle, AlertCircle, Clock, User, Building2, Calendar } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function AprovarSolicitacoes() {
  const [solicitacaoSelecionada, setSolicitacaoSelecionada] = useState(null);
  const [acao, setAcao] = useState(null);
  const [observacao, setObservacao] = useState("");
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: solicitacoes = [], isLoading } = useQuery({
    queryKey: ['solicitacoesPendentes'],
    queryFn: () => base44.entities.HoraExtra.list('-created_date'),
  });

  const solicitacoesPendentes = solicitacoes.filter(s => s.status === "pendente");

  const aprovarReprovarMutation = useMutation({
    mutationFn: ({ id, status, observacao }) => 
      base44.entities.HoraExtra.update(id, {
        status,
        gestor_observacao: observacao,
        gestor_responsavel: user.full_name,
        data_resposta: new Date().toISOString()
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['solicitacoesPendentes'] });
      queryClient.invalidateQueries({ queryKey: ['horasExtras'] });
      setSolicitacaoSelecionada(null);
      setAcao(null);
      setObservacao("");
    },
  });

  const handleAbrirDialog = (solicitacao, tipo) => {
    setSolicitacaoSelecionada(solicitacao);
    setAcao(tipo);
    setObservacao("");
  };

  const handleConfirmar = () => {
    if (!solicitacaoSelecionada) return;
    
    aprovarReprovarMutation.mutate({
      id: solicitacaoSelecionada.id,
      status: acao === "aprovar" ? "aprovada" : "reprovada",
      observacao
    });
  };

  return (
    <div className="p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Aprovar Solicitações</h1>
          <p className="text-slate-600 mt-2">
            Analise e responda às solicitações de horas extras pendentes
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6 mb-8">
          <Card className="border-l-4 border-l-yellow-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Aguardando Aprovação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{solicitacoesPendentes.length}</div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Total de Horas Pendentes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">
                {solicitacoesPendentes.reduce((sum, s) => sum + (s.total_horas || 0), 0).toFixed(1)}h
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-slate-600">
                Encarregados Distintos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">
                {new Set(solicitacoesPendentes.map(s => s.encarregado)).size}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {isLoading ? (
            <Card>
              <CardContent className="p-8 text-center text-slate-500">
                Carregando solicitações...
              </CardContent>
            </Card>
          ) : solicitacoesPendentes.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <CheckCircle className="w-20 h-20 mx-auto mb-4 text-green-500" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">
                  Tudo em dia!
                </h3>
                <p className="text-slate-500">
                  Não há solicitações pendentes de aprovação no momento
                </p>
              </CardContent>
            </Card>
          ) : (
            solicitacoesPendentes.map((solicitacao) => (
              <Card key={solicitacao.id} className="hover:shadow-xl transition-shadow border-l-4 border-l-yellow-500">
                <CardHeader className="bg-gradient-to-r from-slate-50 to-white">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-2xl">{solicitacao.funcionario}</CardTitle>
                        <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 border">
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Pendente
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          Solicitado por: <strong>{solicitacao.encarregado}</strong>
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {format(new Date(solicitacao.created_date), "dd/MM/yyyy 'às' HH:mm")}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="grid md:grid-cols-4 gap-6 mb-6">
                    <div className="space-y-1">
                      <p className="text-sm text-slate-500 flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        Obra
                      </p>
                      <p className="font-semibold text-slate-900">{solicitacao.obra}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-slate-500 flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Data
                      </p>
                      <p className="font-semibold text-slate-900">
                        {format(new Date(solicitacao.data), "dd/MM/yyyy")}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-slate-500 flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        Horário
                      </p>
                      <p className="font-semibold text-slate-900">
                        {solicitacao.horario_inicio} - {solicitacao.horario_fim}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-slate-500">Total de Horas</p>
                      <p className="font-bold text-2xl text-blue-600">
                        {solicitacao.total_horas}h
                      </p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <p className="text-sm font-semibold text-slate-700 mb-2">Justificativa:</p>
                    <p className="text-slate-700 bg-slate-50 p-4 rounded-lg border border-slate-200">
                      {solicitacao.justificativa}
                    </p>
                  </div>

                  <div className="flex gap-3 justify-end pt-4 border-t border-slate-200">
                    <Button
                      variant="outline"
                      onClick={() => handleAbrirDialog(solicitacao, "reprovar")}
                      className="border-red-200 text-red-700 hover:bg-red-50 hover:text-red-800"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Reprovar
                    </Button>
                    <Button
                      onClick={() => handleAbrirDialog(solicitacao, "aprovar")}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Aprovar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        <Dialog open={!!solicitacaoSelecionada} onOpenChange={() => {
          setSolicitacaoSelecionada(null);
          setAcao(null);
        }}>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-xl">
                {acao === "aprovar" ? (
                  <>
                    <CheckCircle className="w-6 h-6 text-green-600" />
                    Aprovar Solicitação
                  </>
                ) : (
                  <>
                    <XCircle className="w-6 h-6 text-red-600" />
                    Reprovar Solicitação
                  </>
                )}
              </DialogTitle>
              <DialogDescription>
                Funcionário: <strong>{solicitacaoSelecionada?.funcionario}</strong> | 
                Horas: <strong>{solicitacaoSelecionada?.total_horas}h</strong>
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="observacao">
                  Observação {acao === "reprovar" && "(obrigatória)"}
                </Label>
                <Textarea
                  id="observacao"
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder={acao === "aprovar" ? 
                    "Adicione uma observação (opcional)" : 
                    "Explique o motivo da reprovação"}
                  rows={4}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setSolicitacaoSelecionada(null);
                  setAcao(null);
                }}
                disabled={aprovarReprovarMutation.isPending}
              >
                Cancelar
              </Button>
              <Button
                onClick={handleConfirmar}
                disabled={aprovarReprovarMutation.isPending || (acao === "reprovar" && !observacao)}
                className={acao === "aprovar" ? "bg-green-600 hover:bg-green-700" : "bg-red-600 hover:bg-red-700"}
              >
                {aprovarReprovarMutation.isPending ? "Processando..." : "Confirmar"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}